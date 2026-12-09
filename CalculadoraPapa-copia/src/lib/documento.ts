/**
 * Pie de documento para auditoría: va en todo lo que se imprime o se exporta
 * (planilla impresa / PDF, Excel completo y CSV del Historial).
 *
 * Revisión vigente para 2026 (la que pasó la fábrica: PTJYM-01 · REV 1 · 02-11-26).
 * Para la revisión del año que viene se cambian sólo estos tres datos.
 */
export const DOCUMENTO = {
  codigo: 'PTJYM-01',
  revision: 1,
  fecha: '2/11/2026',
} as const

/** "rev:1", igual que en la planilla de Excel original */
export const REVISION = `rev:${DOCUMENTO.revision}`

/** En una sola línea: "PTJYM-01   rev:1   2/11/2026" */
export const PIE_DOCUMENTO = `${DOCUMENTO.codigo}   ${REVISION}   ${DOCUMENTO.fecha}`
