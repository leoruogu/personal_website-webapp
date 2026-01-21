export const decodeHtmlEntities = (value: string) => {
  if (!value || !value.includes('&')) return value;
  if (typeof document === 'undefined') {
    return value
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }
  const textarea = document.createElement('textarea');
  textarea.innerHTML = value;
  return textarea.value;
};

export const normalizeToLineBreakHtml = (value: string) => {
  if (!value) return '';
  let next = value;
  next = next.replace(/<\s*br\s*\/?>/gi, '\n');
  next = next.replace(/<\s*\/(p|div|li)\s*>/gi, '\n');
  next = next.replace(/<\s*(p|div|li)\b[^>]*>/gi, '');
  next = next.replace(/<[^>]+>/g, '');
  next = decodeHtmlEntities(next);
  const lines = next
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.join('<br>');
};
