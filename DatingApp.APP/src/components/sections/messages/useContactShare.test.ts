import { describe, expect, it } from "vitest";
import type { ChatMessageDto } from "@/services/signalrService";
import { shareOutcomes } from "./useContactShare";

/** QA Issue 6: each contact request shows what became of it. */
const ev = (id: string, kind: "request" | "accepted" | "declined" | "cancelled" | "text", isMe = true): ChatMessageDto =>
  ({
    id,
    isMe,
    messageText: id,
    sentAt: "2026-12-22T10:00:00Z",
    isContactShareRequest: kind === "request",
    isContactShareAccepted: kind === "accepted",
    isContactShareDeclined: kind === "declined",
    isContactShareCancelled: kind === "cancelled",
  }) as ChatMessageDto;

describe("shareOutcomes", () => {
  it("a waiting request is pending", () => {
    expect(shareOutcomes([ev("r1", "request"), ev("t", "text")], "sent").get("r1")).toBe("pending");
  });
  it("takes the answer that came after each request", () => {
    const m = [ev("r1", "request"), ev("c1", "cancelled"), ev("r2", "request"), ev("d2", "declined", false), ev("r3", "request"), ev("a3", "accepted", false)];
    const out = shareOutcomes(m, "accepted");
    expect(out.get("r1")).toBe("cancelled");
    expect(out.get("r2")).toBe("declined");
    expect(out.get("r3")).toBe("accepted");
  });
  it("the latest request follows the live state when no answer message came", () => {
    expect(shareOutcomes([ev("r1", "request")], "none").get("r1")).toBe("cancelled");
    expect(shareOutcomes([ev("r1", "request", false)], "declined-by-me").get("r1")).toBe("declined");
    expect(shareOutcomes([ev("r1", "request", false)], "received").get("r1")).toBe("pending");
  });
});
