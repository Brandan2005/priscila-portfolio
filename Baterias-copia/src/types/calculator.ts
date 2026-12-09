// src/types/calculator.ts

export interface ApplianceBase {
  id: string;
  name: string;
  category: string;
  nominalWatts: number;
  surgeWatts: number; 
}

export interface TimeRange {
  id: string;
  start: number;
  end: number;
  dutyCycle: number; 
}

export interface InstallationItem {
  id: string; 
  applianceId: string | null; 
  name: string;
  nominalWatts: number;
  surgeWatts: number;
  quantity: number;
  timeRanges: TimeRange[];
}

// ─── MAPEO DE PERFILES Y BATERÍAS PERMITIDAS ───
export const PROFILE_BATTERIES: Record<string, string[]> = {
  'Casa': ['EP2000', 'APEX 300'],
  'Departamento': ['APEX 300', 'EP760'],
  'Camping': ['APEX 300', 'AC200P'], 
  'Motorhome': ['RV5', 'APEX 300'],
  'Barco': ['RV5', 'APEX 300'],
  'Comercio': ['EP760', 'APEX 300'],
  'Obra': ['EP760', 'APEX 300'],
  'Granja': ['EP760', 'APEX 300'],
  'Industrial': ['ES125', 'ES60']
};

// ─── EQUIPOS PREDETERMINADOS AL TOCAR UN PERFIL ───
export const PRESETS: Record<string, { applianceId: string, qty: number }[]> = {
  'Casa': [
    { applianceId: 'heladera_1', qty: 1 },
    { applianceId: 'led_10', qty: 1 },
    { applianceId: 'tv_55', qty: 1 },
    { applianceId: 'router', qty: 1 }
  ],
  'Departamento': [
    { applianceId: 'heladera_1', qty: 1 },
    { applianceId: 'led_10', qty: 1 },
    { applianceId: 'notebook', qty: 1 }
  ],
  'Camping': [
    { applianceId: 'cargador_cel', qty: 3 },
    { applianceId: 'led_10', qty: 1 }
  ],
  'Motorhome': [
    { applianceId: 'heladera_1', qty: 1 },
    { applianceId: 'bomba_agua', qty: 1 },
    { applianceId: 'led_10', qty: 1 }
  ],
  'Barco': [
    { applianceId: 'heladera_1', qty: 1 },
    { applianceId: 'bomba_agua', qty: 1 }
  ],
  'Comercio': [
    { applianceId: 'heladera_com', qty: 1 },
    { applianceId: 'led_10', qty: 2 },
    { applianceId: 'pc_monitor', qty: 1 }
  ],
  'Obra': [
    { applianceId: 'herr_elec', qty: 2 },
    { applianceId: 'led_galpon', qty: 1 }
  ],
  'Granja': [
    { applianceId: 'bomba_agua', qty: 2 },
    { applianceId: 'led_galpon', qty: 1 }
  ],
  'Industrial': [
    { applianceId: 'comp_10', qty: 1 },
    { applianceId: 'led_galpon', qty: 2 }
  ]
};

// ─── CATÁLOGO COMPLETO DE ELECTRODOMÉSTICOS ───
export const APPLIANCE_CATALOG: ApplianceBase[] = [
  // Climatización
  { id: 'ac_3000', name: 'Aire acondicionado (split 3000 frig.)', category: 'Climatización', nominalWatts: 900, surgeWatts: 3000 },
  { id: 'ac_5000', name: 'Aire acondicionado (split 5000 frig.)', category: 'Climatización', nominalWatts: 1500, surgeWatts: 5000 },
  { id: 'vent_pie', name: 'Ventilador de pie', category: 'Climatización', nominalWatts: 60, surgeWatts: 60 },
  { id: 'calefactor', name: 'Calefactor eléctrico', category: 'Climatización', nominalWatts: 1500, surgeWatts: 1500 },

  // Cocina
  { id: 'heladera_1', name: 'Heladera', category: 'Cocina', nominalWatts: 150, surgeWatts: 450 },
  { id: 'freezer', name: 'Freezer', category: 'Cocina', nominalWatts: 200, surgeWatts: 600 },
  { id: 'heladera_com', name: 'Heladera comercial', category: 'Cocina', nominalWatts: 500, surgeWatts: 1500 },
  { id: 'microondas', name: 'Microondas', category: 'Cocina', nominalWatts: 1200, surgeWatts: 1800 },
  { id: 'horno_elec', name: 'Horno eléctrico', category: 'Cocina', nominalWatts: 1500, surgeWatts: 1500 },
  { id: 'pava_elec', name: 'Pava eléctrica', category: 'Cocina', nominalWatts: 1500, surgeWatts: 1500 },
  { id: 'cafetera', name: 'Cafetera', category: 'Cocina', nominalWatts: 900, surgeWatts: 900 },
  { id: 'tostadora', name: 'Tostadora', category: 'Cocina', nominalWatts: 850, surgeWatts: 850 },
  { id: 'licuadora', name: 'Licuadora', category: 'Cocina', nominalWatts: 400, surgeWatts: 800 },

  // Entretenimiento
  { id: 'tv_55', name: 'TV 55"', category: 'Entretenimiento', nominalWatts: 120, surgeWatts: 120 },
  { id: 'tv_32', name: 'TV 32"', category: 'Entretenimiento', nominalWatts: 60, surgeWatts: 60 },
  { id: 'consola', name: 'Consola de videojuegos', category: 'Entretenimiento', nominalWatts: 150, surgeWatts: 150 },
  { id: 'proyector', name: 'Proyector', category: 'Entretenimiento', nominalWatts: 250, surgeWatts: 250 },

  // Trabajo y conectividad
  { id: 'pc_monitor', name: 'Computadora de escritorio + monitor', category: 'Trabajo y conectividad', nominalWatts: 200, surgeWatts: 200 },
  { id: 'notebook', name: 'Notebook / Laptop', category: 'Trabajo y conectividad', nominalWatts: 65, surgeWatts: 65 },
  { id: 'router', name: 'Router WiFi', category: 'Trabajo y conectividad', nominalWatts: 15, surgeWatts: 15 },
  { id: 'cargador_cel', name: 'Cargador de celular', category: 'Trabajo y conectividad', nominalWatts: 10, surgeWatts: 10 },

  // Iluminación
  { id: 'led_10', name: 'Iluminación LED (10 luces)', category: 'Iluminación', nominalWatts: 100, surgeWatts: 100 },
  { id: 'led_galpon', name: 'Iluminación LED galpón', category: 'Iluminación', nominalWatts: 2000, surgeWatts: 2000 },

  // Hogar
  { id: 'lavarropas', name: 'Lavarropas', category: 'Hogar', nominalWatts: 500, surgeWatts: 1500 },
  { id: 'plancha', name: 'Plancha de ropa', category: 'Hogar', nominalWatts: 1500, surgeWatts: 1500 },
  { id: 'aspiradora', name: 'Aspiradora', category: 'Hogar', nominalWatts: 1200, surgeWatts: 2400 },

  // Seguridad y servicios
  { id: 'camara', name: 'Cámara de seguridad', category: 'Seguridad y servicios', nominalWatts: 15, surgeWatts: 15 },
  { id: 'alarma', name: 'Alarma del hogar', category: 'Seguridad y servicios', nominalWatts: 20, surgeWatts: 20 },
  { id: 'bomba_agua', name: 'Bomba de agua', category: 'Seguridad y servicios', nominalWatts: 750, surgeWatts: 3000 },

  // Herramientas
  { id: 'herr_elec', name: 'Herramientas eléctricas', category: 'Herramientas', nominalWatts: 800, surgeWatts: 1600 },

  // Industrial
  { id: 'comp_10', name: 'Compresor industrial (10 HP)', category: 'Industrial', nominalWatts: 7500, surgeWatts: 30000 },
  { id: 'comp_20', name: 'Compresor industrial (20 HP)', category: 'Industrial', nominalWatts: 15000, surgeWatts: 60000 },
  { id: 'motor_10', name: 'Motor trifásico (10 HP)', category: 'Industrial', nominalWatts: 7500, surgeWatts: 37500 },
  { id: 'soldadora', name: 'Soldadora MIG/TIG', category: 'Industrial', nominalWatts: 5000, surgeWatts: 10000 },
  { id: 'torno', name: 'Torno industrial', category: 'Industrial', nominalWatts: 5500, surgeWatts: 16500 },
  { id: 'fresadora', name: 'Fresadora CNC', category: 'Industrial', nominalWatts: 7500, surgeWatts: 18750 },
  { id: 'camara_frig', name: 'Cámara frigorífica industrial', category: 'Industrial', nominalWatts: 5000, surgeWatts: 20000 },
  { id: 'horno_ind', name: 'Horno industrial (panadería)', category: 'Industrial', nominalWatts: 12000, surgeWatts: 12000 },
  { id: 'amasadora', name: 'Amasadora industrial', category: 'Industrial', nominalWatts: 3000, surgeWatts: 9000 },
  { id: 'caldera', name: 'Caldera eléctrica industrial', category: 'Industrial', nominalWatts: 9000, surgeWatts: 9000 },
  { id: 'bomba_centr', name: 'Bomba centrífuga industrial', category: 'Industrial', nominalWatts: 4000, surgeWatts: 16000 },
  { id: 'cinta_transp', name: 'Cinta transportadora', category: 'Industrial', nominalWatts: 2200, surgeWatts: 6600 },
  { id: 'extractor_ind', name: 'Extractor industrial', category: 'Industrial', nominalWatts: 1500, surgeWatts: 4500 },
];