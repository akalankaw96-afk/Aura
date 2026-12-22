"use client";

import React, { useMemo } from "react";
import { ArrowDown, Danger, ShieldTick, TickCircle } from "iconsax-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/context/LanguageContext";
import { BlockedNotice } from "@/components/sections/member/ChatSafety";
import { ContactShareBar, ContactShareEventLine, SHARE_PRIVACY_NOTE } from "@/components/sections/member/ContactShare";
import { ConfirmDialog } from "@/components/ui/Modal";
import { shareOutcomes } from "./useContactShare";
import type { ChatMessageDto, ConversationDto } from "@/services/signalrService";
import type { ChatState } from "./useChat";
import { CHAT_SCROLL_ATTR } from "./useChatScroll";

/**
 * The open conversation: safety note, bubbles, contact-share card and the blocked notice (S05-T07).
 * Only this area scrolls (useChatScroll, QA Issue 8); "typing" shows in the ChatHeader so nothing here moves.
 * Reading older messages when one arrives → a "New message" button jumps down.
 */
export function MessageThread({ chat, conv }: Readonly<{ chat: ChatState; conv: ConversationDto }>) {
  const { t, lang } = useLanguage();
  const { share, safety, activeBlocked } = chat;
  // contact-share events: a request is a small item at its time (its answer changes that item); answers aren't bubbles
  const outcomes = useMemo(() => shareOutcomes(chat.messages, share.shareStatus), [chat.messages, share.shareStatus]);
  const items = chat.messages.filter((m) => !m.isContactShareAccepted && !m.isContactShareDeclined && !m.isContactShareCancelled);
  // my request is on its way but its message hasn't arrived yet → show it at the end meanwhile
  const pendingShown = [...outcomes.entries()].some(([id, o]) => o === "pending" && items.find((m) => m.id === id)?.isMe);
  const showOptimisticRequest = share.shareStatus === "sent" && !pendingShown;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* contact request received / details shared — small bar under the header (QA Issue 9) */}
      {!activeBlocked && (
        <ContactShareBar
          status={share.shareStatus}
          name={conv.partnerName}
          partnerPhone={share.partnerPhone}
          myPhone={chat.myPhone}
          open={share.barOpen}
          onToggle={share.toggleBar}
          onAccept={share.accept}
          onDecline={share.decline}
        />
      )}
      <div
        ref={chat.scroll.scrollRef}
        onScroll={chat.scroll.onScroll}
        {...{ [CHAT_SCROLL_ATTR]: "" }}
        className={cn("relative flex-1 space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain p-3 transition-colors duration-300 sm:p-6", activeBlocked && "bg-surface-subtle")}
      >
        <div className={cn("space-y-4 transition-opacity duration-500", activeBlocked && "pointer-events-none select-none opacity-40 grayscale")}>
          {/* Figma: Safety note */}
          <p className="mx-auto flex w-fit max-w-full items-center gap-2 rounded-[12px] bg-info-bg px-3.5 py-2 text-body-xs font-semibold text-info-fg">
            <ShieldTick size={16} color="currentColor" className="shrink-0" /> {t.messages.safetyNote}
          </p>

          {/* Day Divider */}
          <div className="flex items-center justify-center">
            <span className="rounded-full bg-surface-subtle px-3 py-1 text-caption text-ink-tertiary">{lang === "si" ? "අද" : "Today"}</span>
          </div>

          {items.map((m) =>
            m.isContactShareRequest ? (
              <ContactShareEventLine
                key={m.id}
                mine={!!m.isMe}
                outcome={outcomes.get(m.id) ?? "cancelled"}
                name={conv.partnerName}
                sentAt={m.sentAt}
                onCancel={share.cancel}
                onRespond={share.openBar}
              />
            ) : (
              <MessageBubble key={m.id} message={m} />
            ),
          )}
          {showOptimisticRequest && (
            <ContactShareEventLine mine outcome="pending" name={conv.partnerName} onCancel={share.cancel} onRespond={share.openBar} />
          )}
        </div>

        {activeBlocked && (
          <BlockedNotice name={conv.partnerName} onReport={safety.reportMember} onUnblock={() => safety.unblock(conv.conversationId)} />
        )}
      </div>

      {/* the step before sending: what will be shared */}
      <ConfirmDialog
        open={share.confirmOpen}
        title={`Share contact details with ${conv.partnerName.split(" ")[0] || conv.partnerName}?`}
        description={`If they accept, you’ll both see each other’s mobile and WhatsApp numbers, in this chat only. ${SHARE_PRIVACY_NOTE}`}
        confirmLabel="Send request"
        onConfirm={() => void share.request()}
        onCancel={share.closeConfirm}
      />

      {chat.scroll.hasNewMessage && (
        <Button
          size="sm"
          onClick={() => chat.scroll.scrollToBottom(true)}
          rightIcon={<ArrowDown size={16} color="currentColor" />}
          className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 animate-pop-in shadow-lg"
        >
          {t.messages.newMessage}
        </Button>
      )}
    </div>
  );
}

function MessageBubble({ message: m }: Readonly<{ message: ChatMessageDto }>) {
  const time = m.sentAt ? new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Now";
  return (
    <div className={cn("group flex flex-col", m.isMe ? "items-end" : "items-start")}>
      <div
        className={cn(
          "relative max-w-[85%] break-words p-3.5 text-body-md shadow-xs transition-all sm:max-w-[500px]",
          m.isFlaggedBySafety
            ? "rounded-2xl border-2 border-warning-line bg-warning-bg text-ink"
            : m.isMe
              ? "rounded-2xl rounded-tr-xs bg-brand-gradient text-ink-on-brand"
              : "rounded-2xl rounded-tl-xs border border-line bg-surface-subtle text-ink",
        )}
      >
        {/* Anti-Scam Alert Banner */}
        {m.isFlaggedBySafety && (
          <div className="mb-2 flex items-center gap-1.5 rounded bg-surface-card/70 px-2 py-1 text-caption font-bold text-warning-fg">
            <Danger size={16} color="currentColor" className="shrink-0 text-warning-fg" />
            <span>{m.safetyFlagReason || "Safety Warning: Potential risk detected."}</span>
          </div>
        )}
        <p className={cn(m.isFlaggedBySafety && "italic opacity-90")}>{m.messageText}</p>
      </div>

      <div className="mt-1 flex items-center gap-1 px-1 text-caption text-ink-tertiary">
        <span>{time}</span>
        {m.isMe && (
          <span>
            {/* read: filled tick in brand colour · sent: outline tick */}
            {m.isRead ? (
              <TickCircle size={14} color="currentColor" variant="Bold" aria-label="Read" className="ml-0.5 inline text-brand" />
            ) : (
              <TickCircle size={14} color="currentColor" aria-label="Sent" className="ml-0.5 inline text-ink-tertiary" />
            )}
          </span>
        )}
      </div>
    </div>
  );
}
