"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessageDto } from "@/services/signalrService";

/**
 * Scrolling inside the open chat (QA Issue 8, 2026-12-22).
 * Only the chat area ever scrolls — never the page (`scrollIntoView` moved the whole page on phones).
 *  - opening a chat → jump to the newest message
 *  - my own message → go to the bottom
 *  - a new message while I'm at the newest one → follow it
 *  - a new message while I'm reading older ones → keep my place, show "New message"
 *  - typing, read receipts and other updates → never move anything
 *  - the area gets shorter or taller (contact bar opens, phone keyboard) → stay at the newest message if I was there
 */
const NEAR_BOTTOM_PX = 120;
/** marks the chat's scroll area, so other parts (contact-share card) can scroll inside it too */
export const CHAT_SCROLL_ATTR = "data-chat-scroll";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = (smooth: boolean): ScrollBehavior => (smooth && !reducedMotion() ? "smooth" : "auto");

/** Bring `el` into view inside the chat's scroll area only (like scrollIntoView "nearest", without moving the page). */
export function revealInChat(el: HTMLElement | null) {
  const box = el?.closest<HTMLElement>(`[${CHAT_SCROLL_ATTR}]`);
  if (!el || !box) return;
  const e = el.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  if (e.bottom > b.bottom) box.scrollBy({ top: e.bottom - b.bottom + 12, behavior: motion(true) });
  else if (e.top < b.top) box.scrollBy({ top: e.top - b.top - 12, behavior: motion(true) });
}

export function useChatScroll(messages: ChatMessageDto[], conversationId: string) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);
  const shownConvRef = useRef("");
  const lastIdRef = useRef<string | null>(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: motion(smooth) });
    atBottomRef.current = true;
    setHasNewMessage(false);
  }, []);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
    if (atBottomRef.current) setHasNewMessage(false);
  }, []);

  // another chat opened → forget the old position
  useEffect(() => {
    shownConvRef.current = "";
    lastIdRef.current = null;
    atBottomRef.current = true;
    setHasNewMessage(false);
  }, [conversationId]);

  // keep my place when the area is resized: pinned to the newest message if I was there
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (atBottomRef.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [conversationId]);

  // react only when the newest message changes (not on typing, read receipts or edits)
  useEffect(() => {
    const last = messages[messages.length - 1];
    const lastId = last?.id ?? null;
    if (!conversationId || lastId === lastIdRef.current) return;
    lastIdRef.current = lastId;

    if (shownConvRef.current !== conversationId) {
      // history just loaded for this chat → start at the newest message, no animation
      if (!last) return;
      shownConvRef.current = conversationId;
      requestAnimationFrame(() => scrollToBottom(false));
      return;
    }
    if (last?.isMe || atBottomRef.current) requestAnimationFrame(() => scrollToBottom(true));
    else setHasNewMessage(true);
  }, [messages, conversationId, scrollToBottom]);

  return { scrollRef, onScroll, hasNewMessage, scrollToBottom };
}
