// Datos ficticios para que el panel se vea con uso real. Se cargan una sola vez por navegador.
import { PRODUCTOS, precioFinal, CONFIG_PRECIOS_INICIAL, type AjusteProducto } from './catalogo';
import type { Cliente, Consulta, Item, Jornada, Servicio, Stats, Tecnico, Venta } from './tipos';
import { MARCAS_SERVICE } from '../config/negocio';

let semilla = 7;
const rnd = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const elegir = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const entre = (a: number, b: number) => Math.floor(a + rnd() * (b - a + 1));
const dia = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const iso = (offset: number, h = 10) => `${dia(offset)}T${String(h).padStart(2, '0')}:${String(entre(0, 59)).padStart(2, '0')}:00.000Z`;

const NOMBRES = [
  ['Carolina', 'Suárez'], ['Marcelo', 'Gutiérrez'], ['Silvia', 'Romero'], ['Jorge', 'Paz'], ['Carla', 'Medina'],
  ['Ricardo', 'Sosa'], ['Lorena', 'Benítez'], ['Hugo', 'Ferreyra'], ['Carla', 'Acosta'], ['Daniel', 'Herrera'],
  ['Mónica', 'Juárez'], ['Pablo', 'Domínguez'], ['Carla', 'Ríos'], ['Néstor', 'Molina'], ['Valeria', 'Castro'],
  ['Sergio', 'Ojeda'], ['Natalia', 'Vera'], ['Oscar', 'Correa'], ['Liliana', 'Ledesma'], ['Gustavo', 'Ramos'],
];
const CALLES = ['Belgrano', 'San Martín', 'Rivadavia', 'Mitre', 'Sarmiento', 'Moreno', 'Alsina', 'Lavalle'];
const LOCALIDADES = ['Centro', 'Villa Nueva', 'Barrio Norte', 'San José', 'Las Flores'];
const FALLAS: Record<string, string[]> = {
  'Estufa / calefactor': ['El piloto se apaga a los pocos minutos', 'Llama amarilla y hollín en el vidrio', 'No enciende el tiro balanceado', 'Limpieza y control antes del invierno'],
  'Calefón': ['No enciende al abrir el agua', 'El agua sale tibia', 'Pierde agua por abajo', 'Se apaga solo'],
  'Termotanque': ['Tarda mucho en calentar', 'Pierde por la válvula de alivio', 'El piloto no queda encendido'],
  'Cocina / horno': ['El horno se apaga al soltar la perilla', 'El encendido eléctrico no chispea', 'Robinete duro'],
};

export function cargarDemo(escribir: (clave: string, valor: unknown) => void) {
  semilla = 7;
  const tecnicos: Tecnico[] = [
    { id: 't1', nombre: 'Fabián Ortiz', telefono: '11 5555-0101', especialidad: 'Calefones y termotanques', color: '#2F6BFF', dias: [1, 2, 3, 4, 5], creado: iso(-200), actualizado: iso(-200) },
    { id: 't2', nombre: 'Matías Rey', telefono: '11 5555-0102', especialidad: 'Estufas y tiro balanceado', color: '#F07B1D', dias: [1, 2, 3, 4, 5, 6], creado: iso(-150), actualizado: iso(-150) },
    { id: 't3', nombre: 'Lucas Vidal', telefono: '11 5555-0103', especialidad: 'Cocinas y conversiones', color: '#16A37B', dias: [2, 4, 6], creado: iso(-60), actualizado: iso(-60) },
  ];

  // Copia demo del portfolio: se amplió a un año completo de movimiento y 120 clientes (todo ficticio).
  const PILA = ['Ana', 'Luis', 'Marta', 'Raúl', 'Elena', 'Diego', 'Rosa', 'Iván', 'Inés', 'Walter', 'Gladys', 'Omar', 'Susana', 'Héctor', 'Patricia', 'Rubén'];
  const APE = ['López', 'García', 'Pereyra', 'Ibarra', 'Quiroga', 'Godoy', 'Luna', 'Cabrera', 'Ponce', 'Toledo', 'Rojas', 'Arias'];
  const TODOS = [...NOMBRES, ...Array.from({ length: 100 }, () => [elegir(PILA), elegir(APE)])];
  const clientes: Cliente[] = TODOS.map(([nombre, apellido], i) => ({
    id: `c${i + 1}`,
    nombre,
    apellido,
    telefono: `11 ${entre(2000, 6999)}-${entre(1000, 9999)}`,
    email: i % 3 === 0 ? `${nombre.toLowerCase()}.${apellido.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}@correo.com` : undefined,
    direccion: `${elegir(CALLES)} ${entre(100, 2900)}`,
    localidad: elegir(LOCALIDADES),
    origen: elegir(['web', 'web', 'local', 'whatsapp', 'telefono'] as const),
    notas: i === 0 ? 'Tiene calefón Orbis 14 L y dos calefactores Eskabe.' : undefined,
    creado: iso(-entre(20, 330)),
    actualizado: iso(-10),
  }));

  const conPrecio = PRODUCTOS.filter((p) => p.p > 0);
  const item = (): Item => {
    const p = elegir(conPrecio);
    const { final } = precioFinal(p, CONFIG_PRECIOS_INICIAL);
    return { codigo: p.c, nombre: p.n, cantidad: entre(1, 3), precio: final };
  };
  const total = (it: Item[]) => it.reduce((s, x) => s + x.cantidad * x.precio, 0);

  const ventas: Venta[] = [];
  const consultas: Consulta[] = [];
  for (let i = 0; i < 620; i++) {
    const off = -Math.floor(rnd() * 342);
    const items = Array.from({ length: entre(1, 3) }, item);
    const promo = rnd() < 0.2;
    if (promo) items[0].promo = true;
    const cli = elegir(clientes);
    const cid = `q${i}`;
    const vid = `v${i}`;
    const concretada = i < 560;
    consultas.push({
      id: cid, clienteId: cli.id, tipo: 'productos', items, total: total(items),
      mensaje: '', entrega: rnd() < 0.6 ? 'retiro' : 'envio', estado: concretada ? 'concretada' : elegir(['nueva', 'respondida', 'perdida']),
      ventaId: concretada ? vid : undefined, creado: iso(off, 9), actualizado: iso(off, 9),
    });
    if (concretada)
      ventas.push({
        id: vid, clienteId: cli.id, fecha: dia(off), items, total: total(items), medioPago: rnd() < 0.75 ? 'transferencia' : 'efectivo',
        entrega: consultas[i].entrega!, conPromo: promo, consultaId: cid, creado: iso(off, 12), actualizado: iso(off, 12),
      });
  }
  // Consultas nuevas de hoy y ayer, para que la bandeja tenga movimiento.
  consultas.slice(560).forEach((q, i) => {
    q.estado = i < 4 ? 'nueva' : q.estado;
    if (i < 4) q.creado = q.actualizado = iso(-(i % 2), 8 + i * 2);
  });

  const servicios: Servicio[] = [];
  for (let i = 0; i < 300; i++) {
    const off = i < 262 ? -entre(1, 342) : i < 268 ? 0 : entre(1, 21);
    const artefacto = elegir(Object.keys(FALLAS));
    const cli = elegir(clientes);
    const futuro = off >= 0;
    const repuestos = rnd() < 0.7 ? [item()] : [];
    repuestos.forEach((r) => (r.cantidad = 1));
    const manoObra = elegir([25000, 30000, 35000, 45000, 60000]);
    servicios.push({
      id: `s${i}`, clienteId: cli.id, fecha: dia(off), hora: `${String(entre(9, 17)).padStart(2, '0')}:00`, artefacto, marca: elegir([...MARCAS_SERVICE, 'Otra']),
      falla: elegir(FALLAS[artefacto]), diagnostico: futuro ? undefined : 'Revisado y probado con el cliente.',
      trabajo: futuro ? undefined : 'Se reemplazó la pieza y se reguló la llama.', repuestos, manoObra,
      total: manoObra + total(repuestos), tecnicoId: elegir(tecnicos).id,
      estado: futuro ? (off === 0 && i % 2 ? 'en_curso' : 'agendado') : rnd() < 0.08 ? 'cancelado' : 'terminado',
      minutos: futuro ? undefined : entre(35, 150), garantiaDias: 90, direccion: `${cli.direccion}, ${cli.localidad}`,
      cobrado: !futuro && rnd() > 0.18, creado: iso(off - 2), actualizado: iso(off),
    });
  }
  servicios.push({
    id: 'sp1', clienteId: 'c3', fecha: dia(1), artefacto: 'Calefón', marca: 'Orbis', falla: 'No enciende al abrir el agua',
    repuestos: [], manoObra: 0, total: 0, estado: 'pendiente', garantiaDias: 90, creado: iso(0, 8), actualizado: iso(0, 8),
  });

  const jornadas: Jornada[] = [];
  for (let off = -342; off <= 0; off++) {
    const d = new Date();
    d.setDate(d.getDate() + off);
    if (d.getDay() === 0) continue;
    for (const t of tecnicos) {
      if (rnd() < (d.getDay() === 6 ? 0.35 : 0.72))
        jornadas.push({ id: `j${off}${t.id}`, tecnicoId: t.id, fecha: dia(off), horas: d.getDay() === 6 ? 4 : elegir([6, 8, 8, 9]), creado: iso(off, 19), actualizado: iso(off, 19) });
    }
  }

  const stats: Stats = { porProducto: {}, porDia: {} };
  for (let off = -342; off <= 0; off++) {
    const base = 40 + Math.round(30 * Math.sin((off + 60) / 9)) + entre(0, 25);
    stats.porDia[dia(off)] = { p: Math.round(base * 0.55) + entre(0, 6), v: base, q: Math.round(base / 14) + entre(0, 2), w: Math.round(base / 9) + entre(0, 3) };
  }
  const populares = [
    ...PRODUCTOS.filter((p) => /termocupla universal|perilla.*(orbis|longvie)|v[aá]lvula de agua|membrana|diafragma/i.test(p.n)).slice(0, 30),
    ...Array.from({ length: 60 }, () => elegir(conPrecio)),
  ];
  populares.forEach((p, i) => {
    const v = Math.max(3, 260 - i * 3 + entre(0, 40));
    stats.porProducto[p.c] = { v, q: Math.round(v / entre(8, 16)) };
  });

  // Destacados y promos de ejemplo (se cambian desde el panel).
  const ajustes: Record<string, AjusteProducto> = {};
  const buscar = (rx: RegExp) => PRODUCTOS.find((p) => p.p > 0 && rx.test(p.n));
  [/anafe 2 hornallas alymo blanco/i, /termocupla/i, /calefactor|estufa a gas/i, /disco de arado diam\. 50/i,
   /v[aá]lvula de agua/i, /regulador/i, /perilla.*longvie/i, /farol/i]
    .map(buscar)
    .forEach((p, i) => {
      if (!p) return;
      const { lista } = precioFinal(p, CONFIG_PRECIOS_INICIAL);
      ajustes[p.c] = { destacado: true, orden: i, ...(i % 3 === 1 ? { promo: Math.round((lista * 0.85) / 50) * 50 } : {}), ...(i === 3 ? { nuevo: true } : {}) };
    });

  // Ejemplo: artefactos que se venden con la instalación incluida (el local lo cambia desde el panel).
  PRODUCTOS.filter((p) => /^(Calefones y Duchas electricos|Estufas a gas)/i.test(p.u)).forEach((p) => {
    ajustes[p.c] = { ...ajustes[p.c], instalacion: true };
  });
  // Termotanque, calefón y calefactor de ejemplo, al principio de Destacados.
  ajustes['EJ-TT-001'] = { destacado: true, nuevo: true, orden: -3 };
  ajustes['EJ-CF-001'] = { destacado: true, orden: -2, promo: Math.round((precioFinal(PRODUCTOS.find((p) => p.c === 'EJ-CF-001')!, CONFIG_PRECIOS_INICIAL).lista * 0.9) / 50) * 50 };
  ajustes['EJ-ES-001'] = { destacado: true, orden: -1 };

  escribir('tecnicos', tecnicos);
  escribir('clientes', clientes);
  escribir('ventas', ventas);
  escribir('consultas', consultas);
  escribir('servicios', servicios);
  escribir('jornadas', jornadas);
  escribir('stats', stats);
  escribir('ajustes', ajustes);
}
