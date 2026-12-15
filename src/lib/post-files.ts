export function appendPostFiles(existing: File[], added: File[]): File[] {
  return [...existing, ...added.filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"))];
}