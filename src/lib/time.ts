export function fallbackFromDates(start?: string, end?: string) {
  if (start && end) return `${start} - ${end}`;
  if (start) return start;
  if (end) return end;
  return "";
}
