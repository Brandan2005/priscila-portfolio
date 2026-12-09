/**
 * WitService.js
 * NLP Processing for categorization.
 * Copia demo del portfolio: el servicio externo de lenguaje natural se reemplazó por
 * reglas locales simples (en el original se usa un servicio de NLP con su propia clave, que no se publica).
 */
const RULES = [
  [/super|almac|verdu|carnic|chino/i, 'cat_super'],
  [/colectivo|subte|nafta|uber|taxi|peaje/i, 'cat_transporte'],
  [/netflix|spotify|cine|salida|bar/i, 'cat_ocio'],
  [/luz|gas|agua|internet|celular|expensa/i, 'cat_servicios'],
  [/farmacia|medic|prepaga|dentista/i, 'cat_salud'],
  [/ropa|zapat|zapatilla/i, 'cat_ropa'],
  [/curso|libro|facultad|colegio/i, 'cat_educacion'],
  [/resto|pizza|delivery|cafe|café/i, 'cat_restaurante'],
];

export const processNaturalLanguage = async (text) => {
  const hit = RULES.find(([rx]) => rx.test(text || ''));
  return hit ? hit[1] : null;
};
