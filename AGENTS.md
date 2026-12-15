# Project rules

- Normalize the Messages list with `src/lib/chat-list.ts`: deduplicate direct threads by account ID, not display name, preserve independent groups, and suppress empty participant-less threads. This prevents duplicate and phantom rows without merging distinct accounts.