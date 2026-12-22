"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { markContactAccepted } from "@/lib/feedback";
import { canUse, handleHubLimitError } from "@/lib/usage";
import { useToast } from "@/components/ui/Toast";
import type { ContactShareStatus, ShareOutcome } from "@/components/sections/member/ContactShare";
import { signalrService, type ChatMessageDto, type ConversationDto } from "@/services/signalrService";

/** Hub errors arrive as "CODE: message" — show only the message. */
export const hubMessage = (error: string) => error.replace(/^[A-Z_]+:\s*/, "");

/** Contact-share state of a conversation, worked out from its history (shared once = shared; else the latest request / answer). */
export function shareStateFromHistory(history: ChatMessageDto[]): ContactShareStatus | null {
  const events = history.filter((m) => m.isContactShareRequest || m.isContactShareAccepted || m.isContactShareDeclined || m.isContactShareCancelled);
  const last = events[events.length - 1];
  if (events.some((m) => m.isContactShareAccepted)) return "accepted";
  if (!last) return null;
  if (last.isContactShareRequest) return last.isMe ? "sent" : "received";
  if (last.isContactShareDeclined) return last.isMe ? "declined-by-me" : "declined-by-them";
  return "none";
}

const isShareEvent = (m: ChatMessageDto) => m.isContactShareRequest || m.isContactShareAccepted || !!m.isContactShareDeclined || !!m.isContactShareCancelled;

/**
 * What became of each contact request in a chat (QA Issue 6): request id → outcome, from the next contact event
 * after it; the latest request follows the live state (a cancel can arrive without a message).
 */
export function shareOutcomes(messages: ChatMessageDto[], status: ContactShareStatus): Map<string, ShareOutcome> {
  const events = messages.filter(isShareEvent);
  const out = new Map<string, ShareOutcome>();
  events.forEach((m, i) => {
    if (!m.isContactShareRequest) return;
    const next = events[i + 1];
    if (next) {
      out.set(m.id, next.isContactShareAccepted ? "accepted" : next.isContactShareDeclined ? "declined" : "cancelled");
      return;
    }
    out.set(
      m.id,
      status === "accepted" ? "accepted" : status === "sent" || status === "received" ? "pending" : status.startsWith("declined") ? "declined" : "cancelled",
    );
  });
  return out;
}

/**
 * Share contact details (mutual consent), per conversation (S05-T07: moved out of the Messages page).
 * QA Issues 5, 6, 9: one request at a time (button disabled straight away, double taps ignored, the server refuses a
 * second one), a short confirm before sending, the request as an item in the chat, answers in a bar under the header.
 * State comes from the server (contactShareState); "declined" is kept for the rest of the visit after a "not now".
 * Asking is a Gold feature (the server checks too); answering is free on every plan.
 */
export function useContactShare(activeConv: ConversationDto | undefined, currentProfileId: string) {
  const toast = useToast();
  const [shareByConv, setShareByConv] = useState<Record<string, ContactShareStatus>>({});
  const [partnerPhones, setPartnerPhones] = useState<Record<string, string>>({});
  // a request on its way: a second tap does nothing (QA Issue 5)
  const requestingRef = useRef(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [barOpen, setBarOpen] = useState(false);

  const setShare = useCallback((convId: string, status: ContactShareStatus) => {
    if (status === "accepted") markContactAccepted(); // feedback popup: happy moment
    setShareByConv((s) => ({ ...s, [convId]: status }));
  }, []);

  /** After the chat list loads: take the server state, but keep a "declined" note shown this visit. */
  const syncFromConversations = useCallback((list: ConversationDto[]) => {
    setShareByConv((s) => {
      const next = { ...s };
      for (const c of list) {
        const server = (c.contactShareState ?? (c.isContactShared ? "accepted" : "none")) as ContactShareStatus;
        next[c.conversationId] = server === "none" && s[c.conversationId]?.startsWith("declined") ? s[c.conversationId] : server;
      }
      return next;
    });
  }, []);

  /** After a conversation's history loads (no feedback popup: nothing new happened). */
  const syncFromHistory = useCallback((convId: string, history: ChatMessageDto[]) => {
    const state = shareStateFromHistory(history);
    // never take back "shared": the server may record an accept without a chat message
    if (state) setShareByConv((s) => ({ ...s, [convId]: s[convId] === "accepted" ? "accepted" : state }));
  }, []);

  const setPartnerPhone = useCallback((convId: string, phone: string) => {
    setPartnerPhones((p) => ({ ...p, [convId]: phone }));
  }, []);

  const shareStatus: ContactShareStatus = activeConv
    ? shareByConv[activeConv.conversationId] ?? (activeConv.isContactShared ? "accepted" : "none")
    : "none";
  const partnerPhone = activeConv ? partnerPhones[activeConv.conversationId] || activeConv.partnerPhoneNumber || "" : "";
  const activeConvId = activeConv?.conversationId ?? "";

  // the bar starts closed in every chat
  useEffect(() => setBarOpen(false), [activeConvId]);

  /** "Respond to request" (header, ⋯ menu, chat item) → open the bar under the header */
  const openBar = () => setBarOpen(true);
  const toggleBar = () => setBarOpen((o) => !o);

  /** "Share contact" → first say what will be shared (the privacy note), then send */
  const askRequest = () => {
    if (!activeConv || shareStatus === "sent" || requestingRef.current) return;
    if (!canUse("contactShare")) return;
    setConfirmOpen(true);
  };
  const closeConfirm = () => setConfirmOpen(false);

  const request = async () => {
    if (!activeConv || requestingRef.current) return;
    if (!canUse("contactShare")) return;
    requestingRef.current = true;
    setConfirmOpen(false);
    const convId = activeConv.conversationId;
    const before = shareByConv[convId] ?? "none";
    setShare(convId, "sent");
    const r = await signalrService.requestContactShare(convId, currentProfileId, activeConv.partnerProfileId);
    requestingRef.current = false;
    if (r.ok) {
      toast.success("Request sent", `We’ll let you know when ${activeConv.partnerName.split(" ")[0]} accepts.`);
      return;
    }
    setShare(convId, before);
    if (!handleHubLimitError(r.error)) toast.error("Request not sent", hubMessage(r.error));
  };

  const accept = async () => {
    if (!activeConv) return;
    const convId = activeConv.conversationId;
    setShare(convId, "accepted");
    const r = await signalrService.acceptContactShare(convId, currentProfileId, activeConv.partnerProfileId);
    if (r.ok) {
      setBarOpen(true); // show the number straight away
      toast.success("Contact details shared", `You can now call or WhatsApp ${activeConv.partnerName.split(" ")[0]}.`);
      return;
    }
    setShare(convId, "received");
    toast.error("Couldn’t share", hubMessage(r.error));
  };

  const decline = async () => {
    if (!activeConv) return;
    const convId = activeConv.conversationId;
    setShare(convId, "declined-by-me");
    const r = await signalrService.declineContactShare(activeConv.partnerProfileId);
    if (r.ok) {
      toast.info("Not shared", "Your number stays private. You can share later.");
      return;
    }
    setShare(convId, "received");
    toast.error("Couldn’t answer", hubMessage(r.error));
  };

  const cancel = async () => {
    if (!activeConv) return;
    const convId = activeConv.conversationId;
    setShare(convId, "none");
    const r = await signalrService.cancelContactShare(activeConv.partnerProfileId);
    if (r.ok) {
      toast.info("Request cancelled");
      return;
    }
    setShare(convId, "sent");
    toast.error("Couldn’t cancel", hubMessage(r.error));
  };

  return {
    shareStatus,
    partnerPhone,
    setShare,
    setPartnerPhone,
    syncFromConversations,
    syncFromHistory,
    barOpen,
    openBar,
    toggleBar,
    confirmOpen,
    askRequest,
    closeConfirm,
    request,
    accept,
    decline,
    cancel,
  };
}
