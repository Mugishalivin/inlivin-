import { describe, expect, it } from "vitest";
import { uniqueChatThreads } from "./chat-list";

const thread = (id: string, account: string, updated_at = "2026-12-15T00:00:00Z") => ({
  id, updated_at, participants: account ? [{ user_id: account }] : [],
});

describe("Messages chat list", () => {
  it("shows a direct-chat account once, using the latest activity", () => {
    const old = thread("old", "account-a");
    const recent = { ...thread("recent", "account-a"), lastMessage: { created_at: "2026-12-15T01:00:00Z" } };
    expect(uniqueChatThreads([old, thread("other", "account-b"), recent]).map((c) => c.id))
      .toEqual(["recent", "other"]);
  });
  it("removes empty threads without another participant", () => {
    expect(uniqueChatThreads([thread("empty", "")])).toEqual([]);
  });
  it("keeps separate group chats even with the same members", () => {
    expect(uniqueChatThreads([
      { ...thread("group-a", "account-a"), is_group: true },
      { ...thread("group-b", "account-a"), is_group: true },
    ])).toHaveLength(2);
  });
  it("does not merge different accounts with the same display name", () => {
    expect(uniqueChatThreads([
      { ...thread("a", "account-a"), display_name: "Alex" },
      { ...thread("b", "account-b"), display_name: "Alex" },
    ])).toHaveLength(2);
  });
});