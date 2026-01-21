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
    .map((line) => line.trimEnd());
  const collapsed: string[] = [];
  let emptyCount = 0;
  lines.forEach((line) => {
    const isEmpty = line.trim().length === 0;
    if (isEmpty) {
      emptyCount += 1;
      if (emptyCount <= 1) {
        collapsed.push('');
      }
      return;
    }
    emptyCount = 0;
    collapsed.push(line);
  });
  return collapsed.join('<br>');
};

export const formatHtmlForDisplay = (value: string) => {
  if (!value) return '';
  const decoded = decodeHtmlEntities(value);
  const hasTags = /<[^>]+>/.test(decoded);
  if (!hasTags && decoded.includes('\n')) {
    return decoded.replace(/\r?\n/g, '<br>');
  }
  return decoded;
};
