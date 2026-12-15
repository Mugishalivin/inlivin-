type ChatThread = {
  id: string;
  updated_at: string;
  is_group?: boolean | null;
  participants: { user_id: string }[];
  lastMessage?: { created_at: string };
};

// Keep independent groups, but show one direct thread per account pair.
export function uniqueChatThreads<T extends ChatThread>(threads: T[]): T[] {
  const activity = (thread: T) => Date.parse(thread.lastMessage?.created_at || thread.updated_at) || 0;
  const seen = new Set<string>();
  return [...threads]
    .sort((a, b) => activity(b) - activity(a) || a.id.localeCompare(b.id))
    .filter((thread) => {
      const participantIds = [...new Set(thread.participants.map((p) => p.user_id))].sort();
      if (!thread.is_group && participantIds.length === 0 && !thread.lastMessage) return false;
      const key = !thread.is_group && participantIds.length === 1
        ? `direct:${participantIds[0]}`
        : `thread:${thread.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}