// Descarga de toda la información del panel en un Excel (.xlsx), una hoja por tema.
// Los totales son fórmulas de Excel (se recalculan si editan el archivo).

import { leerAjustes, leerConfig, leerStats, listar } from '../lib/db';
import { RUBROS, logistica, precioFinal, precioLista } from '../lib/precios';
import { cargarCatalogo } from '../islands/cargarCatalogo';
import type { Cliente, Tecnico } from '../lib/tipos';

export type Hoja = 'resumen' | 'clientes' | 'ventas' | 'servicios' | 'consultas' | 'equipo' | 'jornadas' | 'productos' | 'visitas';

export const HOJAS: { id: Hoja; nombre: string; texto: string }[] = [
  { id: 'resumen', nombre: 'Resumen', texto: 'Totales por mes de ventas y services' },
  { id: 'ventas', nombre: 'Ventas', texto: 'Cada producto vendido, con cliente y forma de pago' },
  { id: 'servicios', nombre: 'Services', texto: 'Cada visita, técnico, tiempo, total y si pagó' },
  { id: 'clientes', nombre: 'Clientes', texto: 'Datos, cuánto gastó y cuánto debe' },
  { id: 'consultas', nombre: 'Consultas', texto: 'Pedidos que llegaron desde la página' },
  { id: 'equipo', nombre: 'Equipo', texto: 'Técnicos cargados y sus días' },
  { id: 'jornadas', nombre: 'Días trabajados', texto: 'Quién vino cada día y cuántas horas' },
  { id: 'productos', nombre: 'Productos', texto: 'Catálogo completo con precios y entrega' },
  { id: 'visitas', nombre: 'Visitas a la página', texto: 'Visitas y clics a WhatsApp por día' },
];

export const PRESETS: { nombre: string; hojas: Hoja[] }[] = [
  { nombre: 'Todo', hojas: HOJAS.map((h) => h.id) },
  { nombre: 'Services y ventas', hojas: ['resumen', 'servicios', 'ventas'] },
  { nombre: 'Solo services', hojas: ['servicios'] },
  { nombre: 'Solo ventas', hojas: ['ventas'] },
  { nombre: 'Clientes', hojas: ['clientes'] },
  { nombre: 'Equipo', hojas: ['equipo', 'jornadas'] },
];

export type Periodo = 'todo' | 'mes' | '3meses' | 'anio';
export const PERIODOS: [Periodo, string][] = [['todo', 'Todo el historial'], ['mes', 'Este mes'], ['3meses', 'Últimos 3 meses'], ['anio', 'Este año']];

function desdeDe(p: Periodo) {
  const d = new Date();
  if (p === 'mes') return d.toISOString().slice(0, 8) + '01';
  if (p === '3meses') return new Date(d.getFullYear(), d.getMonth() - 2, 1).toISOString().slice(0, 10);
  if (p === 'anio') return `${d.getFullYear()}-01-01`;
  return '0000';
}

const MONEDA = '"$" #,##0';
const NOMBRES_DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fechaExcel = (iso: string) => new Date(iso.slice(0, 10) + 'T12:00:00');

export async function exportarExcel(hojas: Hoja[], periodo: Periodo) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Mundo Gas';
  wb.created = new Date();
  const desde = desdeDe(periodo);
  const enPeriodo = (f: string) => f.slice(0, 10) >= desde;

  const [clientes, ventasT, serviciosT, consultasT, tecnicos, jornadasT] = await Promise.all([
    listar('clientes', { archivados: true }), listar('ventas'), listar('servicios'), listar('consultas'), listar('tecnicos', { archivados: true }), listar('jornadas'),
  ]);
  const ventas = ventasT.filter((v) => enPeriodo(v.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const servicios = serviciosT.filter((s) => enPeriodo(s.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const consultas = consultasT.filter((c) => enPeriodo(c.creado)).sort((a, b) => a.creado.localeCompare(b.creado));
  const jornadas = jornadasT.filter((j) => enPeriodo(j.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const cli = Object.fromEntries(clientes.map((c) => [c.id, c])) as Record<string, Cliente>;
  const tec = Object.fromEntries(tecnicos.map((t) => [t.id, t])) as Record<string, Tecnico>;
  const nombre = (id: string) => (cli[id] ? `${cli[id].nombre} ${cli[id].apellido}` : '');

  /** Crea una hoja con encabezado fijo, filtros y formato. */
  const hoja = (titulo: string, columnas: { header: string; key: string; width: number; moneda?: boolean; fecha?: boolean }[]) => {
    const ws = wb.addWorksheet(titulo, { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = columnas.map((c) => ({ header: c.header, key: c.key, width: c.width, style: c.moneda ? { numFmt: MONEDA } : c.fecha ? { numFmt: 'dd/mm/yyyy' } : {} }));
    const h = ws.getRow(1);
    h.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    h.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF182437' } };
    h.alignment = { vertical: 'middle' };
    h.height = 22;
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columnas.length } };
    return ws;
  };
  /** Fila de totales al final, con fórmulas SUMA. */
  const totales = (ws: import('exceljs').Worksheet, etiquetaCol: string, cols: string[]) => {
    const ultima = ws.rowCount;
    const fila = ws.addRow({});
    fila.getCell(etiquetaCol).value = 'TOTAL';
    for (const c of cols) fila.getCell(c).value = { formula: `SUM(${c}2:${c}${ultima})` };
    fila.font = { bold: true };
    fila.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6EAEF' } };
  };

  if (hojas.includes('resumen')) {
    const ws = hoja('Resumen', [
      { header: 'Mes', key: 'mes', width: 14 },
      { header: 'Cantidad de ventas', key: 'cv', width: 18 },
      { header: 'Vendido en productos', key: 'tv', width: 22, moneda: true },
      { header: 'Services terminados', key: 'cs', width: 20 },
      { header: 'Facturado en services', key: 'ts', width: 22, moneda: true },
      { header: 'Total del mes', key: 'tt', width: 18, moneda: true },
      { header: 'Services sin cobrar', key: 'deb', width: 20, moneda: true },
    ]);
    const meses = [...new Set([...ventas.map((v) => v.fecha.slice(0, 7)), ...servicios.map((s) => s.fecha.slice(0, 7))])].sort();
    meses.forEach((m, i) => {
      const vs = ventas.filter((v) => v.fecha.startsWith(m));
      const ss = servicios.filter((s) => s.fecha.startsWith(m) && s.estado === 'terminado');
      const r = ws.addRow({ mes: m.split('-').reverse().join('/'), cv: vs.length, tv: vs.reduce((a, v) => a + v.total, 0), cs: ss.length, ts: ss.reduce((a, s) => a + s.total, 0), deb: ss.filter((s) => !s.cobrado).reduce((a, s) => a + Math.max(0, s.total - (s.sena || 0)), 0) });
      r.getCell('tt').value = { formula: `C${i + 2}+E${i + 2}` };
    });
    totales(ws, 'mes', ['B', 'C', 'D', 'E', 'F', 'G']);
    ws.addRow({});
    ws.addRow({ mes: `Descargado el ${new Date().toLocaleDateString('es-AR')}. Para hacer un gráfico: seleccioná las columnas Mes y Total del mes, y en Excel tocá Insertar > Gráfico.` }).font = { italic: true, color: { argb: 'FF5A6779' } };
  }

  if (hojas.includes('ventas')) {
    const ws = hoja('Ventas', [
      { header: 'Fecha', key: 'fecha', width: 12, fecha: true },
      { header: 'Cliente', key: 'cliente', width: 24 },
      { header: 'Teléfono', key: 'tel', width: 16 },
      { header: 'Código', key: 'cod', width: 12 },
      { header: 'Producto', key: 'prod', width: 48 },
      { header: 'Cantidad', key: 'cant', width: 10 },
      { header: 'Precio unitario', key: 'precio', width: 16, moneda: true },
      { header: 'Subtotal', key: 'sub', width: 14, moneda: true },
      { header: 'Con promo', key: 'promo', width: 11 },
      { header: 'Forma de pago', key: 'pago', width: 15 },
      { header: 'Seña de la venta', key: 'sena', width: 16, moneda: true },
      { header: 'Resta cobrar', key: 'resta', width: 14, moneda: true },
      { header: 'Entrega', key: 'entrega', width: 11 },
    ]);
    for (const v of ventas)
      for (const [n, it] of v.items.entries()) {
        const r = ws.addRow({ fecha: fechaExcel(v.fecha), cliente: nombre(v.clienteId), tel: cli[v.clienteId]?.telefono, cod: it.codigo, prod: it.nombre, cant: it.cantidad, precio: it.precio, promo: it.promo ? 'Sí' : 'No', pago: v.medioPago, entrega: v.entrega === 'envio' ? 'Envío' : 'Retiro',
          // La seña y lo que resta van una sola vez por venta (en su primer producto).
          sena: n === 0 && v.sena !== undefined ? v.sena : null, resta: n === 0 && v.sena !== undefined ? (v.saldoCobrado ? 0 : Math.max(0, v.total - v.sena)) : null });
        r.getCell('sub').value = { formula: `F${r.number}*G${r.number}` };
      }
    totales(ws, 'prod', ['F', 'H', 'K', 'L']);
  }

  if (hojas.includes('servicios')) {
    const ws = hoja('Services', [
      { header: 'Fecha', key: 'fecha', width: 12, fecha: true },
      { header: 'Hora', key: 'hora', width: 8 },
      { header: 'Cliente', key: 'cliente', width: 24 },
      { header: 'Teléfono', key: 'tel', width: 16 },
      { header: 'Dirección', key: 'dir', width: 28 },
      { header: 'Artefacto', key: 'art', width: 18 },
      { header: 'Marca', key: 'marca', width: 12 },
      { header: 'Problema', key: 'falla', width: 36 },
      { header: 'Trabajo realizado', key: 'trabajo', width: 36 },
      { header: 'Técnico', key: 'tec', width: 18 },
      { header: 'Estado', key: 'estado', width: 12 },
      { header: 'Minutos', key: 'min', width: 10 },
      { header: 'Repuestos', key: 'rep', width: 14, moneda: true },
      { header: 'Mano de obra', key: 'mo', width: 14, moneda: true },
      { header: 'Total', key: 'total', width: 14, moneda: true },
      { header: '¿Pagó?', key: 'pagado', width: 10 },
      { header: 'Seña', key: 'sena', width: 12, moneda: true },
      { header: 'Debe', key: 'debe', width: 14, moneda: true },
      { header: 'Garantía hasta', key: 'garantia', width: 14, fecha: true },
    ]);
    const ESTADOS: Record<string, string> = { pendiente: 'Sin agendar', agendado: 'Agendado', en_curso: 'En curso', terminado: 'Terminado', cancelado: 'Cancelado' };
    for (const s of servicios) {
      const r = ws.addRow({
        fecha: fechaExcel(s.fecha), hora: s.hora, cliente: nombre(s.clienteId), tel: cli[s.clienteId]?.telefono, dir: s.direccion, art: s.artefacto, marca: s.marca, falla: s.falla,
        trabajo: s.trabajo, tec: tec[s.tecnicoId ?? '']?.nombre ?? '', estado: ESTADOS[s.estado], min: s.minutos ?? null,
        rep: s.repuestos.reduce((a, i) => a + i.precio * i.cantidad, 0), mo: s.manoObra,
        pagado: s.cobrado ? 'Sí' : s.estado !== 'terminado' ? '' : 'No', sena: s.sena ?? null,
        garantia: s.estado === 'terminado' ? new Date(fechaExcel(s.fecha).getTime() + s.garantiaDias * 864e5) : null,
      });
      r.getCell('total').value = { formula: `M${r.number}+N${r.number}` };
      r.getCell('debe').value = { formula: `IF(P${r.number}="No",MAX(0,O${r.number}-Q${r.number}),0)` };
      if (s.estado === 'terminado' && !s.cobrado) r.getCell('pagado').font = { bold: true, color: { argb: 'FFB8401C' } };
    }
    totales(ws, 'falla', ['L', 'M', 'N', 'O', 'Q', 'R']);
  }

  if (hojas.includes('clientes')) {
    const ws = hoja('Clientes', [
      { header: 'Apellido', key: 'ap', width: 16 },
      { header: 'Nombre', key: 'nom', width: 16 },
      { header: 'Teléfono', key: 'tel', width: 16 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Dirección', key: 'dir', width: 26 },
      { header: 'Barrio', key: 'barrio', width: 16 },
      { header: 'Llegó por', key: 'origen', width: 12 },
      { header: 'Cliente desde', key: 'desde', width: 14, fecha: true },
      { header: 'Compras', key: 'compras', width: 10 },
      { header: 'Gastó en productos', key: 'gp', width: 18, moneda: true },
      { header: 'Services', key: 'serv', width: 10 },
      { header: 'Gastó en services', key: 'gs', width: 18, moneda: true },
      { header: 'Total gastado', key: 'total', width: 16, moneda: true },
      { header: 'Debe', key: 'debe', width: 14, moneda: true },
      { header: 'Notas', key: 'notas', width: 36 },
      { header: 'Archivado', key: 'arch', width: 11 },
    ]);
    const ORIGEN: Record<string, string> = { web: 'Página web', local: 'Local', whatsapp: 'WhatsApp', telefono: 'Llamada' };
    for (const c of [...clientes].sort((a, b) => `${a.apellido}${a.nombre}`.localeCompare(`${b.apellido}${b.nombre}`, 'es'))) {
      const vs = ventas.filter((v) => v.clienteId === c.id);
      const ss = servicios.filter((s) => s.clienteId === c.id && s.estado === 'terminado');
      const r = ws.addRow({
        ap: c.apellido, nom: c.nombre, tel: c.telefono, email: c.email, dir: c.direccion, barrio: c.localidad, origen: ORIGEN[c.origen], desde: fechaExcel(c.creado),
        compras: vs.length, gp: vs.reduce((a, v) => a + v.total, 0), serv: ss.length, gs: ss.reduce((a, s) => a + s.total, 0),
        debe: ss.filter((s) => !s.cobrado).reduce((a, s) => a + Math.max(0, s.total - (s.sena || 0)), 0) + vs.reduce((a, v) => a + (v.sena !== undefined && !v.saldoCobrado ? Math.max(0, v.total - v.sena) : 0), 0), notas: c.notas, arch: c.archivado ? 'Sí' : '',
      });
      r.getCell('total').value = { formula: `J${r.number}+L${r.number}` };
    }
    totales(ws, 'ap', ['I', 'J', 'K', 'L', 'M', 'N']);
  }

  if (hojas.includes('consultas')) {
    const ws = hoja('Consultas', [
      { header: 'Fecha', key: 'fecha', width: 12, fecha: true },
      { header: 'Cliente', key: 'cliente', width: 24 },
      { header: 'Teléfono', key: 'tel', width: 16 },
      { header: 'Tipo', key: 'tipo', width: 12 },
      { header: 'Detalle', key: 'detalle', width: 60 },
      { header: 'Total estimado', key: 'total', width: 16, moneda: true },
      { header: 'Entrega', key: 'entrega', width: 11 },
      { header: 'Estado', key: 'estado', width: 16 },
    ]);
    const EST: Record<string, string> = { nueva: 'Nueva', respondida: 'Respondida', concretada: 'Concretada', perdida: 'No se concretó' };
    for (const q of consultas)
      ws.addRow({
        fecha: fechaExcel(q.creado), cliente: nombre(q.clienteId), tel: cli[q.clienteId]?.telefono, tipo: q.tipo === 'service' ? 'Service' : 'Productos',
        detalle: q.tipo === 'service' ? `${q.artefacto} ${q.marca}: ${q.falla}` : q.items.map((i) => `${i.cantidad} x ${i.nombre}`).join('; '),
        total: q.total || null, entrega: q.entrega === 'envio' ? 'Envío' : q.entrega ? 'Retiro' : '', estado: EST[q.estado],
      });
    totales(ws, 'detalle', ['F']);
  }

  if (hojas.includes('equipo')) {
    const ws = hoja('Equipo', [
      { header: 'Nombre', key: 'nombre', width: 22 },
      { header: 'Teléfono', key: 'tel', width: 16 },
      { header: 'Especialidad', key: 'esp', width: 26 },
      { header: 'Días que suele venir', key: 'dias', width: 36 },
      { header: 'Días trabajados', key: 'dt', width: 15 },
      { header: 'Horas trabajadas', key: 'ht', width: 16 },
      { header: 'Services terminados', key: 'st', width: 18 },
      { header: 'Minutos promedio por service', key: 'prom', width: 26 },
      { header: 'Archivado', key: 'arch', width: 11 },
    ]);
    for (const t of tecnicos) {
      const js = jornadas.filter((j) => j.tecnicoId === t.id);
      const ss = servicios.filter((s) => s.tecnicoId === t.id && s.estado === 'terminado');
      const conT = ss.filter((s) => s.minutos);
      ws.addRow({
        nombre: t.nombre, tel: t.telefono, esp: t.especialidad, dias: (t.dias ?? []).map((d) => NOMBRES_DIAS[d]).join(', '),
        dt: js.length, ht: js.reduce((a, j) => a + j.horas, 0), st: ss.length,
        prom: conT.length ? Math.round(conT.reduce((a, s) => a + (s.minutos ?? 0), 0) / conT.length) : null, arch: t.archivado ? 'Sí' : '',
      });
    }
    totales(ws, 'nombre', ['E', 'F', 'G']);
  }

  if (hojas.includes('jornadas')) {
    const ws = hoja('Días trabajados', [
      { header: 'Fecha', key: 'fecha', width: 12, fecha: true },
      { header: 'Día', key: 'dia', width: 12 },
      { header: 'Persona', key: 'persona', width: 22 },
      { header: 'Horas', key: 'horas', width: 8 },
      { header: 'Nota', key: 'nota', width: 30 },
    ]);
    for (const j of jornadas) ws.addRow({ fecha: fechaExcel(j.fecha), dia: NOMBRES_DIAS[fechaExcel(j.fecha).getDay()], persona: tec[j.tecnicoId]?.nombre, horas: j.horas, nota: j.nota });
    totales(ws, 'persona', ['D']);
  }

  if (hojas.includes('productos')) {
    const [catalogo, cfg, ajustes, stats] = [await cargarCatalogo(), leerConfig(), leerAjustes(), leerStats().porProducto];
    const rubro = Object.fromEntries(RUBROS.map((r) => [r.id, r.corto]));
    const ws = hoja('Productos', [
      { header: 'Código', key: 'cod', width: 12 },
      { header: 'Producto', key: 'nombre', width: 52 },
      { header: 'Rubro', key: 'rubro', width: 18 },
      { header: 'Tipo', key: 'tipo', width: 30 },
      { header: 'Costo mayorista (sin IVA)', key: 'costo', width: 22, moneda: true },
      { header: 'Precio de lista', key: 'lista', width: 16, moneda: true },
      { header: 'Precio final', key: 'final', width: 14, moneda: true },
      { header: 'Descuento %', key: 'desc', width: 12 },
      { header: 'Destacado', key: 'dest', width: 11 },
      { header: 'Visible', key: 'vis', width: 9 },
      { header: 'Entrega', key: 'ent', width: 12 },
      { header: 'Instalación', key: 'inst', width: 12 },
      { header: 'Tamaño', key: 'tam', width: 10 },
      { header: 'Vistas', key: 'vistas', width: 9 },
      { header: 'Consultas', key: 'cons', width: 10 },
    ]);
    for (const p of catalogo) {
      const a = ajustes[p.c];
      const l = logistica(p, a);
      const lista = a?.precio ?? precioLista(p, cfg);
      const { final } = precioFinal(p, cfg, a);
      ws.addRow({
        cod: p.c, nombre: p.n, rubro: rubro[p.r], tipo: p.u, costo: p.p, lista, final, desc: lista > final ? Math.round((1 - final / lista) * 100) : null,
        dest: a?.destacado ? 'Sí' : '', vis: a?.oculto ? 'No' : 'Sí', ent: l.envio ? 'Se envía' : 'Solo retiro', inst: l.instalacion ? 'Incluida' : '', tam: l.tamano,
        vistas: stats[p.c]?.v ?? 0, cons: stats[p.c]?.q ?? 0,
      });
    }
  }

  if (hojas.includes('visitas')) {
    const ws = hoja('Visitas a la página', [
      { header: 'Fecha', key: 'fecha', width: 12, fecha: true },
      { header: 'Personas que entraron', key: 'p', width: 22 },
      { header: 'Productos vistos', key: 'v', width: 18 },
      { header: 'Clics a WhatsApp', key: 'w', width: 18 },
      { header: 'Consultas enviadas', key: 'q', width: 18 },
    ]);
    Object.entries(leerStats().porDia).filter(([f]) => enPeriodo(f)).sort(([a], [b]) => a.localeCompare(b))
      .forEach(([f, x]) => ws.addRow({ fecha: fechaExcel(f), p: x.p ?? 0, v: x.v, w: x.w, q: x.q }));
    totales(ws, 'fecha', ['B', 'C', 'D', 'E']);
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `MundoGas_${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return wb.worksheets.map((w) => w.name);
}
