/**
 * sanitize.js
 * Escapes free-text values before they are interpolated into innerHTML template
 * strings, to prevent stored XSS (a description/nombre containing HTML/JS
 * would otherwise execute when rendered back from Firebase).
 */
const ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (value) => {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
};
