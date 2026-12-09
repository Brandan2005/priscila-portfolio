// Datos del negocio. Todo lo marcado con "COMPLETAR" hay que confirmarlo con Mundo Gas.
// El número de WhatsApp, horarios y zona también se pueden cambiar desde el panel (Ajustes).

export const NEGOCIO = {
  nombre: 'Mundo Gas',
  bajada: 'Repuestos, artefactos y service técnico de gas',
  whatsapp: '5491100000000', // COMPLETAR: formato internacional sin + ni espacios (54 9 11 ...)
  telefonoVisible: '11 0000-0000', // COMPLETAR
  email: 'mundogas@gmail.com',
  direccion: 'Av. Siempre Viva 1234', // COMPLETAR
  localidad: 'Buenos Aires', // COMPLETAR
  provincia: 'Buenos Aires',
  zonaEnvios: 'Envíos a coordinar en la zona', // COMPLETAR cuando se confirme la zona
  mapaUrl: 'https://maps.google.com/?q=Mundo+Gas', // COMPLETAR con el link de Google Maps del local
  horarios: [
    { dias: 'Lunes a viernes', horas: '8:30 a 13 y 15 a 19' },
    { dias: 'Sábados', horas: '9 a 13' },
  ],
  instagram: '', // opcional
};

// Marcas con las que trabajan como service. Confirmar cuáles son "service oficial".
export const MARCAS_SERVICE = ['Orbis', 'Volcán', 'Longvie', 'Domec', 'Emegé', 'Eskabe'];

export const ARTEFACTOS = ['Estufa / calefactor', 'Calefón', 'Termotanque', 'Cocina / horno', 'Anafe', 'Caldera', 'Instalación', 'Otro'];

export const SERVICIOS = [
  {
    id: 'estufas',
    titulo: 'Estufas y calefactores',
    texto: 'Piloto que se apaga, llama amarilla, olor a gas o tiro balanceado que no prende. Limpieza y puesta a punto antes del invierno.',
    ilus: 'estufa',
  },
  {
    id: 'calefones',
    titulo: 'Calefones',
    texto: 'No enciende, se apaga al abrir el agua, sale tibia o pierde. Cambio de membrana, válvula de agua, termocupla y piloto.',
    ilus: 'calefon',
  },
  {
    id: 'termotanques',
    titulo: 'Termotanques',
    texto: 'Recuperación lenta, pérdidas, termostato o ánodo de magnesio. Revisión de válvula de alivio y quemador.',
    ilus: 'anodo',
  },
  {
    id: 'cocinas',
    titulo: 'Cocinas y hornos',
    texto: 'Horno que no mantiene la llama, válvula de seguridad, encendido eléctrico, robinetes duros y perillas.',
    ilus: 'quemador',
  },
  {
    id: 'conversion',
    titulo: 'Conversión de gas',
    texto: 'Paso de gas envasado a gas natural (y al revés): cambio de inyectores y regulación de cada artefacto.',
    ilus: 'inyector',
  },
  {
    id: 'instalacion',
    titulo: 'Instalación y conexión',
    texto: 'Conexión de artefactos nuevos, flexibles, llaves de paso y control de pérdidas.',
    ilus: 'llave',
  },
];
