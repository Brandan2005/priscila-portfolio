// Mails: los reales se guardan en minúsculas y sin espacios. Las fichas manuales pueden no tener mail
// (vacío, ".", un número, etc.): esos valores se respetan tal cual y no cuentan como duplicados.
export const isRealEmail = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || '').trim());
export const cleanEmail = (e) => {
  const t = String(e || '').trim();
  return isRealEmail(t) ? t.toLowerCase() : t;
};
export const findByEmail = (users, email, ignoreUid) => {
  const key = String(email || '').trim().toLowerCase();
  if (!isRealEmail(key)) return null;
  return (users || []).find(u => u.uid !== ignoreUid && String(u.email || '').trim().toLowerCase() === key) || null;
};
