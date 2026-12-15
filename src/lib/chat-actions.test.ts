import { describe, expect, it, vi } from "vitest";
import { deleteChatPermanently } from "./chat-actions";

describe("permanent chat deletion", () => {
  it("deletes the chosen chat through the permanent deletion action", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: null });
    await deleteChatPermanently({ rpc }, "chosen-chat");
    expect(rpc).toHaveBeenCalledWith("delete_chat_permanently", { _conversation_id: "chosen-chat" });
  });
  it("rejects a refused deletion rather than reporting success", async () => {
    const rpc = vi.fn().mockResolvedValue({ error: { message: "Not permitted" } });
    await expect(deleteChatPermanently({ rpc }, "other-chat")).rejects.toThrow("Not permitted");
  });
});