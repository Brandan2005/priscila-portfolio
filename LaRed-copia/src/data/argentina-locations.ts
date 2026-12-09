// src/data/argentina-locations.ts
// Provincias con foco en CABA y GBA

export const PROVINCIAS = [
  'CABA',
  'GBA Zona Norte',
  'GBA Zona Sur',
  'GBA Zona Oeste',
  'Buenos Aires (interior)',
  'Córdoba',
  'Santa Fe',
  'Mendoza',
  'Tucumán',
  'Entre Ríos',
  'Salta',
  'Misiones',
  'Chaco',
  'Corrientes',
  'Santiago del Estero',
  'San Juan',
  'Jujuy',
  'Río Negro',
  'Neuquén',
  'Formosa',
  'Chubut',
  'San Luis',
  'Catamarca',
  'La Rioja',
  'La Pampa',
  'Santa Cruz',
  'Tierra del Fuego',
];

export const BARRIOS_POR_PROVINCIA: Record<string, string[]> = {
  'CABA': [
    'Palermo', 'Belgrano', 'Recoleta', 'Núñez', 'Colegiales',
    'Villa Urquiza', 'Saavedra', 'Devoto', 'Villa del Parque',
    'Caballito', 'Flores', 'Floresta', 'Almagro', 'Villa Crespo',
    'Chacarita', 'Villa Ortúzar', 'Parque Chas', 'Coghlan',
    'Barracas', 'La Boca', 'San Telmo', 'Monserrat', 'San Nicolás',
    'Retiro', 'Puerto Madero', 'Constitución', 'Boedo', 'San Cristóbal',
    'Parque Patricios', 'Nueva Pompeya', 'Villa Lugano', 'Mataderos',
    'Liniers', 'Monte Castro', 'Versalles', 'Villa Real', 'Villa General Mitre',
    'Parque Avellaneda', 'Parque Chacabuco', 'Villa Soldati', 'Villa Riachuelo',
  ],
  'GBA Zona Norte': [
    'San Isidro', 'Martínez', 'Acassuso', 'Beccar', 'Boulogne',
    'El Talar', 'La Lucila', 'Olivos', 'Vicente López', 'Florida',
    'Munro', 'Villa Adelina', 'Santos Lugares', 'Palermo Chico',
    'Nordelta', 'Tigre', 'San Fernando', 'Escobar', 'Pilar',
    'Del Viso', 'Tortuguitas', 'Los Cardales', 'Campana', 'Zárate',
    'San Miguel', 'José C. Paz', 'Malvinas Argentinas', 'Grand Bourg',
    'General Pacheco', 'Don Torcuato', 'Garín', 'Belén de Escobar',
  ],
  'GBA Zona Sur': [
    'Avellaneda', 'Lanús', 'Lomas de Zamora', 'Banfield', 'Temperley',
    'Quilmes', 'Berazategui', 'Florencio Varela', 'Bernal', 'Wilde',
    'Adrogué', 'Longchamps', 'Monte Grande', 'Ezeiza', 'Canning',
    'Almirante Brown', 'Claypole', 'San Francisco Solano', 'Varela',
    'La Plata', 'Berisso', 'Ensenada', 'Brandsen',
  ],
  'GBA Zona Oeste': [
    'Morón', 'Ituzaingó', 'Castelar', 'El Palomar', 'Haedo',
    'Ramos Mejía', 'San Justo', 'La Matanza', 'Merlo', 'Moreno',
    'Luján', 'Tres de Febrero', 'Caseros', 'Ciudadela', 'Villa del Parque',
    'Gregorio de Laferrere', 'González Catán', 'Isidro Casanova',
    'Virrey del Pino', 'Rafael Castillo',
  ],
};

export const getBafriosByProvincia = (provincia: string): string[] => {
  return BARRIOS_POR_PROVINCIA[provincia] || [];
};
