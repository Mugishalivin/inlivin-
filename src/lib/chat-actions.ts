type ChatClient = { rpc: (name: "delete_chat_permanently", args: { _conversation_id: string }) => PromiseLike<{ error: { message: string } | null }> };

export async function deleteChatPermanently(client: ChatClient, conversationId: string) {
  const { error } = await client.rpc("delete_chat_permanently", { _conversation_id: conversationId });
  if (error) throw new Error(error.message);
}