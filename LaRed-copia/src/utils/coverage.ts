// src/utils/coverage.ts

export const hasServiceCoverage = (provincia?: string, barrio?: string): boolean => {
  if (!provincia) return true; // Default to true if not set (fallback)
  
  const p = provincia.toLowerCase();
  const c = barrio?.toLowerCase() || '';
  
  if (p.includes('caba') || p.includes('ciudad autónoma de buenos aires')) return true;
  if (p.includes('buenos aires')) return true;
  
  // Rosario, Santa Fe
  if (p.includes('santa fe') && c.includes('rosario')) return true;
  
  return false;
};
