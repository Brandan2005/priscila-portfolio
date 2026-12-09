import type { BatterySpec } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO BLUETTI — 14 modelos y accesorios (Sincronizado con Typescript)
// ─────────────────────────────────────────────────────────────────────────────
export const BATTERIES: BatterySpec[] = [
  // 1. AC180P ────────────────────────────────────────────────────────────────
  {
    id: 'ac180p',
    model: 'AC180P',
    category: 'portatiles',
    capacityWh: 1440,
    outputW: 1800,
    surgeW: 2700,
    lifeCycles: 3500,
    weightKg: 17.0,
    voltage: '120VAC / 230VAC',
    image: '/AC180P.webp',
    heroTagline: 'Energía silenciosa y limpia',
    heroDetail: 'Ideal para camping, motorhome o backup hogareño chico. 1440Wh · 1800W.',
    bgColor: 'from-blue-50 via-sky-100 to-white',
    price: 0,
    stock: 10,
    technicalSpecs: {
      solarInputMax: '500 W (12-60 VDC, 10 A)',
      acInputMax: '1,440 W (0-80% en 1 hora)',
      batteryType: 'LiFePO4',
      expandable: 'No',
      switchoverUPS: '≤20 ms',
    },
    capabilities: {
      ideal_para: 'Camping, motorhomes, filmación en exteriores, food trucks y backup hogareño.',
      heladera: 'Sí — Alimenta heladeras portátiles para camping o mantiene la heladera del hogar durante cortes.',
      aire_acondicionado: 'No especificado para aires acondicionados domésticos en el catálogo.',
      combo_pesado: 'Parcial — Soporta WiFi, heladera, electrónica y luces simultáneamente o equipos de food truck.',
    },
  },

  // 2. AC200P L ───────────────────────────────────────────────────────────────
  {
    id: 'ac200pl',
    model: 'AC200P L',
    category: 'portatiles',
    capacityWh: 2304,
    outputW: 2400,
    surgeW: 3600,
    lifeCycles: 3000,
    weightKg: 28.3,
    voltage: '120VAC',
    image: '/AC200PL.webp',
    heroTagline: 'Carga solar totalmente autónoma',
    heroDetail: 'Mantiene nevera, luces y cargadores toda la noche. Expandible. 2400W.',
    bgColor: 'from-sky-100 via-blue-50 to-white',
    price: 0,
    stock: 5,
    technicalSpecs: {
      solarInputMax: '1,200 W (12-145 VDC)',
      batteryType: 'LiFePO4',
      expandable: 'Sí (Hasta 2xB300K, 2xB210P o 1xB230)',
      switchoverUPS: '≤20 ms',
    },
    capabilities: {
      ideal_para: 'Camping outdoor, trabajo remoto, herramientas de exteriores y backup de emergencia.',
      heladera: 'Sí — Mantiene nevera portátil en camping o la nevera de la casa durante una noche completa.',
      aire_acondicionado: 'No está diseñado como fuente principal para aire acondicionado según especificaciones.',
      combo_pesado: 'Parcial — Alimenta herramientas, laptops, luces y proyectores simultáneamente.',
    },
  },

  // 3. APEX 300 ──────────────────────────────────────────────────────────────
  {
    id: 'apex300',
    model: 'APEX 300',
    category: 'portatiles',
    capacityWh: 2760,
    outputW: 3840,
    surgeW: 7680,
    lifeCycles: 6000,
    weightKg: 38.0,
    voltage: '120V / 240V Dual',
    image: '/Apex300.png',
    heroTagline: 'El Tope de Gama Definitivo',
    heroDetail: 'Backup completo del hogar o RV con hasta 58 kWh de expansión. 3840W.',
    bgColor: 'from-blue-100 via-indigo-50 to-white',
    price: 0,
    stock: 2,
    technicalSpecs: {
      solarInputMax: '2,400 W base (Hasta 30 kW con SolarX 4K)',
      batteryType: 'LiFePO4',
      expandable: 'Sí, hasta 6× B300K',
      switchoverUPS: '20 ms (0 ms en configuración especial)',
    },
    capabilities: {
      ideal_para: 'Backup del hogar con panel de distribución (AT1), RV, Autocaravana y Cabañas Off-Grid.',
      heladera: 'Sí — Alimenta todas las necesidades de refrigeración del hogar o motorhome.',
      aire_acondicionado: 'Sí — Capaz de alimentar aires acondicionados de RV o domésticos (hasta 7680W de pico).',
      combo_pesado: 'Sí — Alimenta aires, hornos, cafeteras de RV o herramientas industriales en cabañas.',
    },
  },

  // 4. RV5 ───────────────────────────────────────────────────────────────────
  {
    id: 'rv5',
    model: 'RV5',
    category: 'movilidad',
    capacityWh: 10240,
    outputW: 5000,
    surgeW: 5000,
    lifeCycles: 6000,
    weightKg: 16.0,
    voltage: '48V Sistema / 120VAC Salida',
    image: '/RV5.webp',
    heroTagline: 'Sistema Completo para RV',
    heroDetail: 'Diseñado para casas rodantes y embarcaciones con sistema 48V. 5000W.',
    bgColor: 'from-slate-100 via-gray-50 to-white',
    price: 0,
    stock: 2,
    technicalSpecs: {
      solarInputMax: '1,800 W (12-50V)',
      batteryType: 'LiFePO4 y Plomo-ácido',
      expandable: 'Sí, hasta 24× B4810',
      switchoverUPS: '≤20 ms',
    },
    capabilities: {
      ideal_para: 'Casas rodantes (RV), barcos, cabañas y expediciones off-grid.',
      heladera: 'Sí — Mantiene la refrigeración del RV de forma continua.',
      aire_acondicionado: 'Sí — Alimenta el aire acondicionado del motorhome o casa rodante.',
      combo_pesado: 'Sí — Cubre aire acondicionado, microondas, cafetera y todos los electrodomésticos del RV.',
    },
  },

  // 5. EP760 ─────────────────────────────────────────────────────────────────
  {
    id: 'ep760',
    model: 'EP760',
    category: 'casa',
    capacityWh: 4960,
    outputW: 7600,
    surgeW: 7600,
    lifeCycles: 6000,
    weightKg: 46.0,
    voltage: 'Monofásica (L/N/PE)',
    image: '/EP760.webp',
    heroTagline: 'Energía de respaldo monofásica',
    heroDetail: 'Backup del hogar con conmutación en <10 ms. 7600W.',
    bgColor: 'from-slate-50 via-blue-50 to-white',
    price: 0,
    stock: 2,
    technicalSpecs: {
      solarInputMax: '9,000 W (3 MPPT de 3 kW c/u)',
      batteryType: 'LiFePO4',
      expandable: 'Sí, 1-4 baterías B500',
      switchoverUPS: '<10 ms',
    },
    capabilities: {
      ideal_para: 'Casas con red monofásica, pequeñas granjas y autoconsumo solar.',
      heladera: 'Sí — Respaldo completo para la refrigeración familiar.',
      aire_acondicionado: 'Sí — Diseñado para climatización de hogar.',
      combo_pesado: 'Sí — Cubre las necesidades completas de una vivienda familiar o pequeña granja.',
    },
  },

  // 6. EP2000 ────────────────────────────────────────────────────────────────
  {
    id: 'ep2000',
    model: 'EP2000',
    category: 'casa',
    capacityWh: 14700,
    outputW: 20000,
    surgeW: 20000,
    lifeCycles: 6000,
    weightKg: 60.0,
    voltage: 'Trifásica (3L/N/PE)',
    image: '/EP2000.webp',
    heroTagline: 'Seguridad en el hogar, ahorro en facturas',
    heroDetail: 'Alimenta villas y casas grandes con energía solar. Hasta 20kW.',
    bgColor: 'from-gray-100 via-slate-50 to-white',
    price: 0,
    stock: 2,
    technicalSpecs: {
      solarInputMax: '30 kW',
      batteryType: 'LiFePO4',
      expandable: 'Sí, 2-7 baterías B700. Paralelo hasta 3 EP2000',
      switchoverUPS: '<10 ms',
    },
    capabilities: {
      ideal_para: 'Villas, casas grandes, pequeñas empresas o granjas con red trifásica.',
      heladera: 'Sí — Cubre múltiples refrigeradores y lavavajillas.',
      aire_acondicionado: 'Sí — Alimenta bombas de calor y sistemas de aire central.',
      combo_pesado: 'Sí — Alimenta toda la casa: bomba de calor, nevera, cargador de EV y hornos de 3500W.',
    },
  },

  // 7. ES60 ──────────────────────────────────────────────────────────────────
  {
    id: 'es60',
    model: 'ES60',
    category: 'industrial',
    capacityWh: 128000,
    outputW: 60000,
    surgeW: 66000,
    lifeCycles: 8000,
    weightKg: 1800.0,
    voltage: 'Trifásica (400V 3W+N+PE)',
    image: '/ES60.webp',
    heroTagline: 'Gestión Inteligente para Comercio',
    heroDetail: 'Evita actualizar transformadores recortando picos de demanda. 60kW.',
    bgColor: 'from-slate-200 via-gray-100 to-white',
    price: 0,
    stock: 1,
    technicalSpecs: {
      solarInputMax: '76.8 kW (200V-800V, 2 MPPT)',
      batteryType: 'LiFePO4',
      expandable: 'Sí, hasta 6 unidades en paralelo',
      switchoverUPS: '<20 ms',
    },
    capabilities: {
      ideal_para: 'Microrredes off-grid, industrias, comercios de alto consumo y edificios.',
      heladera: 'Sí — Apto para cadenas de frío y procesos industriales.',
      aire_acondicionado: 'Sí — Respalda la climatización de empresas y edificios.',
      combo_pesado: 'Sí — Alimenta plantas enteras, recorta picos de consumo y maximiza acoplamiento solar DC.',
    },
  },

  // 8. ES125X ────────────────────────────────────────────────────────────────
  {
    id: 'es125x',
    model: 'ES125X',
    category: 'industrial',
    capacityWh: 241000,
    outputW: 125000,
    surgeW: 137000,
    lifeCycles: 8000,
    weightKg: 3500.0,
    voltage: 'Trifásica (400V 3P+N+PE)',
    image: '/ES125X.webp',
    heroTagline: 'Solución Industrial All-In-One',
    heroDetail: 'Alimenta instalaciones de gran consumo con 125kW continuos.',
    bgColor: 'from-gray-200 via-slate-100 to-white',
    price: 0,
    stock: 1,
    technicalSpecs: {
      solarInputMax: '120 kW',
      batteryType: 'LiFePO4',
      expandable: 'Sí, hasta 6 unidades (on-grid) / 4 unidades (off-grid)',
      switchoverUPS: '≤10 ms',
    },
    capabilities: {
      ideal_para: 'Instalaciones industriales pesadas, grandes granjas y off-grid crítico.',
      heladera: 'Sí — Sistemas de frío a escala industrial.',
      aire_acondicionado: 'Sí — Plantas climatizadas completas.',
      combo_pesado: 'Sí — Conmutación automática red/off-grid <10ms para instalaciones donde no puede haber cortes.',
    },
  },

  // 9. B300K ─────────────────────────────────────────────────────────────────
  {
    id: 'b300k',
    model: 'B300K',
    category: 'expansion',
    capacityWh: 2764.8,
    outputW: 0,
    surgeW: 0,
    lifeCycles: 4000,
    weightKg: 29.5,
    voltage: 'DC (Cable Expansión)',
    image: '/B300K.png',
    heroTagline: 'Máxima Capacidad',
    heroDetail: 'Batería de expansión modular de 2.76 kWh para línea portátil.',
    bgColor: 'from-slate-50 via-blue-50 to-white',
    price: 0,
    stock: 10,
    capabilities: {
      ideal_para: 'Expandir la APEX 300, AC200L, AC200MAX, AC300 y AC500.',
      heladera: 'Depende de la estación principal (suministra autonomía extra).',
      aire_acondicionado: 'Depende de la estación principal conectada.',
      combo_pesado: 'Con 3 APEX 300 en paralelo, se pueden conectar hasta 18 baterías B300K (58 kWh).',
    },
  },

  // 10. B4810 ────────────────────────────────────────────────────────────────
  {
    id: 'b4810',
    model: 'B4810',
    category: 'expansion',
    capacityWh: 5120,
    outputW: 0,
    surgeW: 0,
    lifeCycles: 6000,
    weightKg: 47.0,
    voltage: '51.2V',
    image: '/B4810.webp',
    heroTagline: 'Batería para Climas Extremos',
    heroDetail: 'Autocalentamiento integrado para operar en frío extremo. 5.12 kWh.',
    bgColor: 'from-slate-100 via-gray-50 to-white',
    price: 0,
    stock: 10,
    capabilities: {
      ideal_para: 'Expansión de energía para la RV5 en casas rodantes o náutica.',
      heladera: 'Expande la autonomía del sistema RV5.',
      aire_acondicionado: 'Expande la autonomía del sistema RV5.',
      combo_pesado: 'Permite instalar hasta 24 baterías en paralelo (122 kWh totales).',
    },
  },

  // 11. B500 ─────────────────────────────────────────────────────────────────
  {
    id: 'b500',
    model: 'B500',
    category: 'expansion',
    capacityWh: 4960,
    outputW: 0,
    surgeW: 0,
    lifeCycles: 6000,
    weightKg: 58.0,
    voltage: 'DC',
    image: '/B500.webp',
    heroTagline: 'Expansión del Hogar',
    heroDetail: 'Batería de expansión modular para el sistema EP760. 4.96 kWh.',
    bgColor: 'from-gray-50 via-slate-100 to-white',
    price: 0,
    stock: 5,
    capabilities: {
      ideal_para: 'Almacenar energía solar o de red junto al inversor EP760.',
      heladera: 'Expansión de autonomía para respaldo ante cortes.',
      aire_acondicionado: 'Expansión de autonomía para climatización.',
      combo_pesado: 'Se pueden apilar de 1 a 4 paquetes para lograr hasta 19.84 kWh.',
    },
  },

  // 12. B700 ─────────────────────────────────────────────────────────────────
  {
    id: 'b700',
    model: 'B700',
    category: 'expansion',
    capacityWh: 7372,
    outputW: 0,
    surgeW: 0,
    lifeCycles: 6000,
    weightKg: 72.0,
    voltage: 'DC',
    image: '/B700.webp',
    heroTagline: 'Batería de Alta Capacidad',
    heroDetail: 'Expansión masiva para el EP2000. 7.37 kWh por unidad.',
    bgColor: 'from-gray-100 via-slate-50 to-white',
    price: 0,
    stock: 5,
    capabilities: {
      ideal_para: 'Maximizar el uso de energía solar en casas grandes y villas con EP2000.',
      heladera: 'Mantiene las cargas esenciales de toda la casa.',
      aire_acondicionado: 'Extiende autonomía de bombas de calor y AC.',
      combo_pesado: 'Se conectan de 2 a 7 baterías por EP2000 (hasta 154.8 kWh en paralelo).',
    },
  },

  // 13. CHARGER 1 ────────────────────────────────────────────────────────────
  {
    id: 'charger1',
    model: 'CHARGER 1',
    category: 'accesorios',
    capacityWh: 0,
    outputW: 560,
    surgeW: 0,
    lifeCycles: 0,
    weightKg: 0.72,
    voltage: 'Salida: 15–56V Ajustable',
    image: '/Charger1.webp',
    heroTagline: 'Carga Rápida en Ruta',
    heroDetail: 'Cargador de alternador DC de 560W para vehículos 12V/24V.',
    bgColor: 'from-slate-50 via-gray-100 to-white',
    price: 0,
    stock: 15,
    capabilities: {
      ideal_para: 'Recargar estaciones en motorhomes, off-road y camionetas de servicio durante el manejo.',
      heladera: 'Es un cargador, no una fuente directa.',
      aire_acondicionado: 'Es un accesorio de carga.',
      combo_pesado: 'Carga 6 veces más rápido que la cigarrera estándar (~100W).',
    },
  },

  // 14. EMS CONTROLLER ───────────────────────────────────────────────────────
  {
    id: 'ems_controller',
    model: 'EMS CONTROLLER',
    category: 'accesorios',
    capacityWh: 0,
    outputW: 0,
    surgeW: 0,
    lifeCycles: 0,
    weightKg: 0.65,
    voltage: 'Entrada DC 9–15V',
    image: '/EMSController.webp',
    heroTagline: 'Control Multi-Inversor',
    heroDetail: 'Pantalla táctil de 4.3" para gestión tarifaria (ToU) y monitoreo solar.',
    bgColor: 'from-gray-100 via-slate-50 to-white',
    price: 0,
    stock: 5,
    capabilities: {
      ideal_para: 'Gestionar inversores EP900, EP800, EP760 y EP2000.',
      heladera: 'Panel de control inteligente.',
      aire_acondicionado: 'Panel de control.',
      combo_pesado: 'Programa carga en tarifas bajas y descarga en horas pico. Controla hasta 3 inversores simultáneos.',
    },
  }
];

// Carrusel del Banner Principal (Home)
export const HERO_BATTERIES: BatterySpec[] = [
  BATTERIES.find(b => b.id === 'apex300')!,
  BATTERIES.find(b => b.id === 'ep2000')!,
  BATTERIES.find(b => b.id === 'rv5')!,
  BATTERIES.find(b => b.id === 'ac180p')!,
];

// ─────────────────────────────────────────────────────────────────────────────
// FAQ — Adaptadas a los 14 modelos exactos
// ─────────────────────────────────────────────────────────────────────────────
export const FAQ_DATA = [
  {
    id: 1,
    emoji: '🏠',
    question: '¿Puedo conectar el EP2000 para alimentar toda mi casa?',
    answer:
      'Sí, el sistema híbrido EP2000 está diseñado exactamente para eso. Alimenta instalaciones trifásicas con una potencia de hasta 20kW. Soporta el consumo simultáneo de toda la casa: bomba de calor, horno, lavavajillas y cargador de vehículos eléctricos, con un tiempo de conmutación (UPS) imperceptible menor a 10 ms.',
  },
  {
    id: 2,
    emoji: '🚐',
    question: '¿Qué opciones tengo para una casa rodante o embarcación?',
    answer:
      'Recomendamos el sistema RV5 o la estación portátil APEX 300. El RV5 es de instalación fija (48V) y soporta hasta 5000W, ideal para aires acondicionados y microondas de motorhomes. La APEX 300 es una opción portátil que alimenta todos los electrodomésticos de la casa rodante.',
  },
  {
    id: 3,
    emoji: '⚡',
    question: '¿Cuál es la diferencia entre el sistema industrial ES60 y ES125X?',
    answer:
      'Ambos son sistemas para la industria. El ES60 cuenta con 60kW de salida y 128kWh de capacidad, usando refrigeración líquida. El ES125X es la solución "All-In-One" de escala masiva con refrigeración por aire forzado, entregando 125kW de salida y una capacidad gigante de 241kWh. Ambos permiten conexión trifásica y recortes de picos de demanda.',
  },
  {
    id: 4,
    emoji: '❄️',
    question: '¿Cuál modelo portátil necesito para un aire acondicionado?',
    answer:
      'Para aires acondicionados de RV o domésticos desde una fuente portátil, necesitarás la APEX 300. Entrega 3840W continuos y picos de 7680W, garantizando el arranque sin problemas. Para uso residencial permanente, los inversores EP760 o EP2000 son las opciones adecuadas.',
  },
  {
    id: 5,
    emoji: '☀️',
    question: '¿Puedo cargar desde los paneles solares y el auto al mismo tiempo?',
    answer:
      'Sí. Con el accesorio CHARGER 1 podés recargar desde el alternador de tu auto (12V/24V) aportando hasta 560W mientras manejás. Además, los equipos como el APEX 300 o el AC200P L soportan múltiples entradas, permitiendo integrar paneles solares portátiles simultáneamente.',
  },
  {
    id: 6,
    emoji: '🔋',
    question: '¿Las baterías de expansión funcionan solas?',
    answer:
      'No. Los módulos B300K, B4810, B500 y B700 son estrictamente baterías de expansión (LiFePO4). Necesitan conectarse a sus respectivos sistemas principales (APEX 300, RV5, EP760 o EP2000) para funcionar, donde multiplican drásticamente la capacidad total del sistema.',
  },
  {
    id: 7,
    emoji: '🔌',
    question: '¿El EP760 es compatible con mi red eléctrica?',
    answer:
      'El EP760 está diseñado específicamente para redes eléctricas monofásicas. Si en tu hogar o cabaña cuentas con energía monofásica (L/N/PE), es el equipo ideal, proveyendo hasta 7600W de respaldo y soportando autoconsumo solar.',
  },
  {
    id: 8,
    emoji: '🛡️',
    question: '¿Tienen garantía y soporte técnico local?',
    answer:
      'Sí. Todos los equipos que comercializamos cuentan con Garantía Oficial Bluetti, que dependiendo del sistema (como los EP2000 o los ES industriales) llega hasta los 10 años. Nuestro equipo local gestiona la asistencia postventa sin intermediarios.',
  },
];