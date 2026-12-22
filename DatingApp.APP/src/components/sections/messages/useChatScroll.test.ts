import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatMessageDto } from "@/services/signalrService";
import { useChatScroll } from "./useChatScroll";

/** QA Issue 8: the chat must only scroll its own area, and only when it should. */
const msg = (id: string, isMe = false): ChatMessageDto =>
  ({ id, isMe, messageText: id, conversationId: "c1", sentAt: "2026-12-22T10:00:00Z" }) as ChatMessageDto;

/** a fake scroll area: 1000px of content in a 400px box */
function fakeBox(scrollTop: number) {
  const el = document.createElement("div");
  Object.defineProperty(el, "scrollHeight", { value: 1000, configurable: true });
  Object.defineProperty(el, "clientHeight", { value: 400, configurable: true });
  el.scrollTop = scrollTop;
  el.scrollTo = vi.fn() as unknown as typeof el.scrollTo;
  return el;
}

describe("useChatScroll", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });
  afterEach(() => vi.unstubAllGlobals());

  function setup(scrollTop: number) {
    const box = fakeBox(scrollTop);
    const hook = renderHook(({ messages }) => useChatScroll(messages, "c1"), { initialProps: { messages: [msg("1"), msg("2")] } });
    // attach the box, then let history "load"
    (hook.result.current.scrollRef as { current: HTMLDivElement | null }).current = box;
    hook.rerender({ messages: [msg("1"), msg("2"), msg("3")] });
    return { box, hook };
  }

  it("never scrolls the page itself", () => {
    const { hook } = setup(600);
    hook.rerender({ messages: [msg("1"), msg("2"), msg("3"), msg("4")] });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("follows a new message when I'm at the newest one", () => {
    const { box, hook } = setup(600); // 1000 - 600 - 400 = 0 → at the bottom
    act(() => hook.result.current.onScroll());
    (box.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    hook.rerender({ messages: [msg("1"), msg("2"), msg("3"), msg("4")] });
    expect(box.scrollTo).toHaveBeenCalledWith({ top: 1000, behavior: "smooth" });
    expect(hook.result.current.hasNewMessage).toBe(false);
  });

  it("keeps my place and shows New message while I read older ones", () => {
    const { box, hook } = setup(600);
    box.scrollTop = 100; // reading older messages
    act(() => hook.result.current.onScroll());
    (box.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    hook.rerender({ messages: [msg("1"), msg("2"), msg("3"), msg("4")] });
    expect(box.scrollTo).not.toHaveBeenCalled();
    expect(hook.result.current.hasNewMessage).toBe(true);
    act(() => hook.result.current.scrollToBottom(true));
    expect(box.scrollTo).toHaveBeenCalled();
    expect(hook.result.current.hasNewMessage).toBe(false);
  });

  it("always goes to the bottom for my own message", () => {
    const { box, hook } = setup(600);
    box.scrollTop = 100;
    act(() => hook.result.current.onScroll());
    (box.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    hook.rerender({ messages: [msg("1"), msg("2"), msg("3"), msg("mine", true)] });
    expect(box.scrollTo).toHaveBeenCalled();
  });

  it("does nothing when only other fields change (typing, read receipts)", () => {
    const { box, hook } = setup(600);
    (box.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    hook.rerender({ messages: [msg("1"), msg("2"), { ...msg("3"), isRead: true }] });
    expect(box.scrollTo).not.toHaveBeenCalled();
  });
});
