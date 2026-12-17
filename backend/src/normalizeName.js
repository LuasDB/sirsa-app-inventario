export function normalizeName(rawName) {
  return rawName
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
