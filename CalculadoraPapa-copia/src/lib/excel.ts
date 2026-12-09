/**
 * Excel: leer la planilla mensual (PRODUCCION 2026) y descargar toda la base en un .xlsx.
 * ExcelJS pesa ~1 MB: este archivo se carga recién cuando se toca el botón.
 */
import ExcelJS from 'exceljs'
import { DOCUMENTO, REVISION } from './documento'
import type { EstadoDia, Operario, Pieza, Registro, Settings } from '../data/types'
import { calcularFilas } from './agg'
import { horasNetasJornada } from './calc'
import { ESTADOS, estadoDeRegistro, INFO_ESTADO, tieneProduccion } from './estados'
import { MESES_LARGOS, resumenAnual, type Planilla } from './planilla'

/* ═══════════════ LEER la planilla del Excel ═══════════════ */

const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE']

/** Leyenda de la planilla → estado de la página (mismo criterio que scripts/importar_excel_2026.py) */
const COLORES: Record<string, [EstadoDia, string | null]> = {
  FFFFFF00: ['sin_produccion', null],
  FFFF0000: ['falta', null],
  FF008080: ['vacaciones', null],
  FF33CCCC: ['vacaciones', 'Color turquesa claro en el Excel; se tomó como vacaciones'],
  FF333399: ['trabajos_varios', null],
  FF993300: ['sin_trabajo', null],
  FF800080: ['problemas', 'En el Excel este violeta era igual para "Problemas al fabricar" y "Primera vez / nuevo"'],
  FFFF8080: ['no_trabajo', null],
}

/** Color de celda → estado: los de la leyenda del Excel y, además, las categorías propias (Fijos → Listas) */
function colorEstado(col: string): [EstadoDia, string | null] | undefined {
  if (COLORES[col]) return COLORES[col]
  const propia = ESTADOS.find((e) => e.propia && `FF${e.color.replace('#', '').toUpperCase()}` === col)
  return propia ? [propia.id, null] : undefined
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
const nombreLindo = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())

function numero(v: ExcelJS.CellValue): number | null {
  if (typeof v === 'number') return v
  if (v && typeof v === 'object' && 'result' in v && typeof (v as { result: unknown }).result === 'number') return (v as { result: number }).result
  return null
}
function texto(v: ExcelJS.CellValue): string | null {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && 'richText' in v) return (v as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join('')
  return null
}
function colorDe(cell: ExcelJS.Cell): string | null {
  const f = cell.fill
  if (!f || f.type !== 'pattern' || f.pattern === 'none') return null
  return (f.fgColor?.argb ?? null)?.toUpperCase() ?? null
}

export interface ResultadoLectura {
  operarios: Operario[]
  registros: Registro[]
  porHoja: { hoja: string; registros: number }[]
  avisos: string[]
}

/** Quita imágenes/dibujos del .xlsx (no tienen datos) para que se pueda leer igual. */
async function sinDibujos(datos: ArrayBuffer): Promise<ArrayBuffer> {
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(datos)
  for (const nombre of Object.keys(zip.files)) {
    if (/^xl\/(drawings|media)\//.test(nombre)) zip.remove(nombre)
    else if (/^xl\/worksheets\/sheet\d+\.xml$/.test(nombre)) {
      const xml = await zip.file(nombre)!.async('string')
      zip.file(nombre, xml.replace(/<(\w+:)?drawing [^>]*\/>/g, '').replace(/<(\w+:)?legacyDrawing [^>]*\/>/g, ''))
    } else if (/^xl\/worksheets\/_rels\/.*\.rels$/.test(nombre)) {
      const xml = await zip.file(nombre)!.async('string')
      zip.file(nombre, xml.replace(/<Relationship [^>]*Type="[^"]*\/(drawing|vmlDrawing)"[^>]*\/>/g, ''))
    } else if (nombre === '[Content_Types].xml') {
      const xml = await zip.file(nombre)!.async('string')
      zip.file(nombre, xml.replace(/<Override [^>]*PartName="\/xl\/drawings\/[^"]*"[^>]*\/>/g, ''))
    }
  }
  return zip.generateAsync({ type: 'arraybuffer' })
}

/** Lee un .xlsx con el formato de la planilla mensual (una hoja por mes, fila 7 = días, columna B = operarios). */
export async function leerPlanillaExcel(archivo: File): Promise<ResultadoLectura> {
  if (/\.xls$/i.test(archivo.name)) {
    throw new Error('Es un .xls viejo: abrilo en Excel y guardalo como "Libro de Excel (.xlsx)", después subilo de nuevo.')
  }
  const datos = await archivo.arrayBuffer()
  let wb = new ExcelJS.Workbook()
  try {
    await wb.xlsx.load(datos)
  } catch {
    // Algunos Excel (guardados con otros programas) traen dibujos que la librería no entiende.
    // Los dibujos no tienen datos: se sacan y se vuelve a leer.
    wb = new ExcelJS.Workbook()
    await wb.xlsx.load(await sinDibujos(datos))
  }
  const ahora = Date.now()
  const registros: Registro[] = []
  const operarios = new Map<string, Operario>()
  const porHoja: { hoja: string; registros: number }[] = []
  const avisos: string[] = []
  let ultimaLista: string[] | null = null

  // Año del archivo: el que más se repite en D1/C1 de las hojas (si una hoja no lo tiene, se usa éste, nunca "el año actual")
  const aniosHojas: number[] = []
  wb.eachSheet((ws) => {
    const y = [ws.getCell('D1').value, ws.getCell('C1').value].map(numero).find((x) => x && x > 2000 && x < 2100)
    if (y) aniosHojas.push(y)
  })
  const delNombre = Number(/(20\d\d)/.exec(archivo.name)?.[1]) || null
  const anioArchivo =
    [...aniosHojas].sort((a, b) => aniosHojas.filter((x) => x === b).length - aniosHojas.filter((x) => x === a).length)[0] ?? delNombre ?? new Date().getFullYear()

  wb.eachSheet((ws) => {
    const mes = MESES.findIndex((m) => ws.name.toUpperCase().startsWith(m)) + 1
    if (!mes) return
    const anio = [ws.getCell('D1').value, ws.getCell('C1').value].map(numero).find((x) => x && x > 2000 && x < 2100) ?? anioArchivo
    const dias: [number, number][] = []
    ws.getRow(7).eachCell({ includeEmpty: false }, (cell, col) => {
      const d = numero(cell.value)
      if (col >= 3 && d && d >= 1 && d <= 31) dias.push([col, d])
    })
    // Días repetidos en el encabezado (ej. JULIO 2026 tiene "29" dos veces y le falta el 28):
    // si un día es igual al siguiente y hay hueco con el anterior, es el día que falta.
    for (let i = 0; i < dias.length - 1; i++) {
      const ant = i > 0 ? dias[i - 1][1] : 0
      if (dias[i][1] === dias[i + 1][1] && dias[i][1] - ant > 1) {
        const corregido = dias[i][1] - 1
        avisos.push(`${ws.name}: la columna del día ${dias[i][1]} está repetida; se tomó la primera como día ${corregido}.`)
        dias[i] = [dias[i][0], corregido]
      } else if (dias[i][1] === dias[i + 1][1]) {
        avisos.push(`${ws.name}: el día ${dias[i][1]} aparece dos veces en el encabezado; revisalo en el Excel.`)
      }
    }
    const filas: [number, string][] = []
    for (let r = 8; r < 40; r++) {
      const nombre = texto(ws.getCell(r, 2).value)
      if (nombre && numero(ws.getCell(r, 1).value) != null) filas.push([r, nombre])
    }
    if (filas.length) ultimaLista = filas.map(([, n]) => nombreLindo(n))
    let n = 0
    for (const [r, crudo] of filas) {
      const nombre = nombreLindo(crudo)
      const opId = `xls-op-${slug(nombre)}`
      for (const [c, dia] of dias) {
        const cell = ws.getCell(r, c)
        const val = numero(cell.value)
        const col = colorDe(cell)
        const fecha = `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
        const base = {
          id: `xls${anio}-${slug(nombre)}-${fecha}`,
          fecha,
          operario: nombre,
          operarioId: opId,
          piezaId: '',
          piezaNombre: 'Planilla de producción',
          proceso: 'General' as const,
          unidad: 'piezas' as const,
          estandarHora: 0,
          entrada: '07:30',
          paradas: [],
          buenas: 0,
          defectuosas: 0,
          origen: `excel-${anio}`,
          creado: ahora,
          actualizado: ahora,
        }
        let reg: Registro | null = null
        if (val != null) {
          // Un número sobre violeta = trabajó con problemas / primera vez, y tiene % igual
          const conColor = col && colorEstado(col) && INFO_ESTADO[colorEstado(col)![0]].conPct ? colorEstado(col)![0] : null
          reg = {
            ...base,
            estadoDia: conColor ?? 'produccion',
            cumplimientoDirecto: val,
            salida: '16:30',
            descansos: [{ id: 'almuerzo', nombre: 'Almuerzo', minutos: 45, tomado: true }],
            notas: col && col !== 'FFFFFFFF' ? `Celda con color #${col.slice(2)} en el Excel` : undefined,
          }
        } else if (col && colorEstado(col)) {
          const [estado, nota] = colorEstado(col)!
          reg = {
            ...base,
            estadoDia: estado,
            salida: '07:30',
            descansos: [],
            ausente: estado === 'falta' || undefined,
            motivoAusencia: estado === 'falta' ? 'Falta (planilla)' : undefined,
            notas: nota ?? undefined,
          }
        } else if (col && col !== 'FFFFFFFF') {
          reg = { ...base, estadoDia: 'otro', salida: '07:30', descansos: [], colorOriginal: `#${col.slice(2)}`, notas: `Color #${col.slice(2)} sin leyenda en el Excel` }
        }
        if (!reg) continue
        registros.push(reg)
        if (!operarios.has(opId)) operarios.set(opId, { id: opId, nombre, activo: true, productivo: true, sector: 'Planilla de producción', creado: ahora })
        n++
      }
    }
    porHoja.push({ hoja: ws.name, registros: n })
  })

  const lista = ultimaLista as string[] | null
  if (lista) for (const o of operarios.values()) o.activo = lista.includes(o.nombre)
  if (!registros.length) avisos.push('No se encontraron datos: ¿es la planilla mensual (una hoja por mes, días en la fila 7)?')
  return { operarios: [...operarios.values()], registros, porHoja, avisos }
}

/* ═══════════════ DESCARGAR todo en Excel ═══════════════ */

const ARGB = (hex: string) => 'FF' + hex.replace('#', '').toUpperCase()
const relleno = (hex: string): ExcelJS.Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: ARGB(hex) } })
const COBRE = 'B5582A'
const borde: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFD9D2C5' } },
  bottom: { style: 'thin', color: { argb: 'FFD9D2C5' } },
  left: { style: 'thin', color: { argb: 'FFD9D2C5' } },
  right: { style: 'thin', color: { argb: 'FFD9D2C5' } },
}
const colLetra = (n: number) => {
  let s = ''
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

function titulo(ws: ExcelJS.Worksheet, texto: string, sub: string, ancho: number) {
  ws.mergeCells(1, 1, 1, Math.max(2, ancho))
  const t = ws.getCell(1, 1)
  t.value = texto
  t.font = { bold: true, size: 15, color: { argb: 'FF1C1A17' } }
  ws.mergeCells(2, 1, 2, Math.max(2, ancho))
  const s = ws.getCell(2, 1)
  s.value = sub
  s.font = { size: 10, color: { argb: 'FF6B645A' } }
}

function encabezado(row: ExcelJS.Row) {
  row.eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    c.fill = relleno(COBRE)
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
    c.border = borde
  })
  row.height = 44
}

export interface DatosExport {
  registros: Registro[]
  operarios: Operario[]
  piezas: Pieza[]
  settings: Settings
}

/** Descarga "produccion-AAAA-MM-DD.xlsx" con toda la base. */
export async function descargarExcelCompleto(d: DatosExport): Promise<void> {
  const buf = await armarExcel(d)
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `produccion-${new Date().toISOString().slice(0, 10)}.xlsx`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Arma el libro de Excel con toda la base (resumen, una hoja por mes, asistencia, registros…). */
export async function armarExcel(d: DatosExport): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Control de Producción'
  wb.created = new Date()
  const hoy = new Date().toLocaleDateString('es-AR')
  const netas = horasNetasJornada(d.settings)
  const anios = [...new Set(d.registros.map((r) => Number(r.fecha.slice(0, 4))))].sort()

  /* ── Resumen anual (como la hoja PROMEDIO, pero sin #REF!) ── */
  const res = wb.addWorksheet('Resumen', { views: [{ state: 'frozen', ySplit: 4 }] })
  const cabRes = ['Año', 'Mes', 'Días trabajados', 'Operarios con producción', '% promedio (todos los días)', '% promedio (como la planilla)', 'Faltas', 'Vacaciones', 'Sin producción', 'Otros estados', 'Horas productivas disponibles']
  titulo(res, 'Resumen anual de producción', `Generado el ${hoy} · horas netas por jornada: ${String(netas).replace('.', ',')} h · ${DOCUMENTO.codigo} ${REVISION} ${DOCUMENTO.fecha}`, cabRes.length)
  const hr = res.getRow(4)
  hr.values = cabRes
  encabezado(hr)
  const planillasTodas: Planilla[] = []
  let fila = 5
  for (const anio of anios) {
    const { meses, planillas } = resumenAnual(d.registros, d.operarios, d.settings, anio, netas)
    planillasTodas.push(...planillas)
    const desde = fila
    for (const m of meses) {
      const row = res.getRow(fila++)
      row.values = [anio, m.nombre, m.diasTrabajados, m.operarios, m.promedioDias, m.promedioDePromedios, m.faltas, m.vacaciones, m.sinProduccion, m.otros, m.horasDisponibles]
      row.eachCell((c) => (c.border = borde))
    }
    if (meses.length) {
      // Totales del año con fórmulas, para que se vea de dónde sale cada número
      const row = res.getRow(fila++)
      const r = (col: string, f: 'AVERAGE' | 'SUM') => ({ formula: `IFERROR(${f}(${col}${desde}:${col}${fila - 2}),"")` })
      row.values = [anio, 'TOTAL / PROMEDIO AÑO', r('C', 'SUM'), r('D', 'AVERAGE'), r('E', 'AVERAGE'), r('F', 'AVERAGE'), r('G', 'SUM'), r('H', 'SUM'), r('I', 'SUM'), r('J', 'SUM'), r('K', 'SUM')]
      row.font = { bold: true }
      row.eachCell((c) => {
        c.border = borde
        c.fill = relleno('F4E3D7')
      })
      fila++
    }
  }
  res.columns.forEach((c, i) => (c.width = i === 1 ? 24 : 15))
  ;['E', 'F', 'D'].forEach((c) => (res.getColumn(c).numFmt = '0.0'))
  res.getColumn('K').numFmt = '#,##0'

  /* ── Una hoja por mes, como la planilla original ── */
  for (const p of planillasTodas) {
    const nombreHoja = `${MESES_LARGOS[p.mes - 1].slice(0, 3)} ${p.anio}`
    const ws = wb.addWorksheet(nombreHoja, { views: [{ state: 'frozen', xSplit: 2, ySplit: 5 }] })
    const nDias = p.dias.length
    const colProm = 3 + nDias
    titulo(ws, `Planilla de producción — ${MESES_LARGOS[p.mes - 1]} ${p.anio}`, `${DOCUMENTO.codigo} ${REVISION} ${DOCUMENTO.fecha} · ${nDias} días trabajados · ${p.operariosConProduccion} operarios con producción`, colProm + 2)
    const cab = ws.getRow(5)
    cab.values = ['Nº', 'Operario', ...p.dias.map((x) => x.dia), '%', 'Faltas']
    encabezado(cab)
    p.filas.forEach((f, i) => {
      const r = 6 + i
      const row = ws.getRow(r)
      row.getCell(1).value = i + 1
      row.getCell(2).value = f.nombre + (f.operario?.productivo === false ? ' (no cuenta)' : '')
      p.dias.forEach((dia, j) => {
        const c = row.getCell(3 + j)
        const celda = f.celdas[dia.fecha]
        c.border = borde
        c.alignment = { horizontal: 'center' }
        if (!celda) return
        if (celda.valor != null) {
          c.value = Math.round(celda.valor * 10) / 10
          c.numFmt = '0'
          // "Primera vez" / "Problemas al fabricar" con %: el número va sobre su color
          if (celda.estado !== 'produccion') {
            c.fill = relleno(celda.color)
            c.font = { bold: true, color: { argb: `FF${INFO_ESTADO[celda.estado].texto.replace('#', '')}` } }
            c.note = INFO_ESTADO[celda.estado].nombre
          }
        } else {
          c.fill = relleno(celda.color)
          c.note = INFO_ESTADO[celda.estado].nombre
        }
      })
      // % del operario = promedio de sus días (fórmula, como en la planilla)
      const rango = `${colLetra(3)}${r}:${colLetra(colProm - 1)}${r}`
      row.getCell(colProm).value = { formula: `IFERROR(AVERAGE(${rango}),"")`, result: f.promedio ?? undefined }
      row.getCell(colProm).numFmt = '0.0'
      row.getCell(colProm).font = { bold: true }
      row.getCell(colProm + 1).value = f.conteo.falta ?? 0
      ;[1, 2, colProm, colProm + 1].forEach((k) => (row.getCell(k).border = borde))
    })
    const filaFin = 6 + p.filas.length
    const rowP = ws.getRow(filaFin + 1)
    rowP.getCell(2).value = 'PROMEDIO DEL MES'
    rowP.getCell(2).font = { bold: true }
    const cuentan = p.filas.map((f, i) => (f.operario?.productivo === false ? null : `${colLetra(colProm)}${6 + i}`)).filter(Boolean)
    rowP.getCell(colProm).value = { formula: cuentan.length ? `IFERROR(AVERAGE(${cuentan.join(',')}),"")` : '""', result: p.promedioDePromedios ?? undefined }
    rowP.getCell(colProm).numFmt = '0.0'
    rowP.getCell(colProm).font = { bold: true, color: { argb: ARGB(COBRE) } }
    rowP.getCell(colProm + 1).value = { formula: `SUM(${colLetra(colProm + 1)}6:${colLetra(colProm + 1)}${filaFin - 1})`, result: p.conteo.falta ?? 0 }
    // Escala de color en los % (rojo → amarillo → verde)
    if (p.filas.length && nDias) {
      ws.addConditionalFormatting({
        ref: `C6:${colLetra(colProm - 1)}${filaFin - 1}`,
        rules: [
          {
            type: 'colorScale',
            priority: 1,
            cfvo: [
              { type: 'num', value: 70 },
              { type: 'num', value: 90 },
              { type: 'num', value: 100 },
            ],
            color: [{ argb: 'FFF5C2BC' }, { argb: 'FFFFF2CC' }, { argb: 'FFD7EBDD' }],
          },
        ],
      })
    }
    // Pie de auditoría, como la fila lila de la planilla original: código · revisión · fecha
    const filaPie = filaFin + 2
    const ultimaCol = colProm + 1
    for (let k = 1; k <= ultimaCol; k++) ws.getCell(filaPie, k).fill = relleno('#CCCCFF')
    const medio = Math.max(3, Math.round(ultimaCol / 2))
    ws.getCell(filaPie, 2).value = DOCUMENTO.codigo
    ws.getCell(filaPie, medio).value = REVISION
    ws.getCell(filaPie, ultimaCol - 1).value = DOCUMENTO.fecha
    ;[2, medio, ultimaCol - 1].forEach((k) => {
      const c = ws.getCell(filaPie, k)
      c.font = { bold: true, size: 12 }
      c.alignment = { horizontal: k === 2 ? 'left' : 'center' }
    })
    ws.getRow(filaPie).height = 20
    // Leyenda
    let lr = filaFin + 4
    ws.getCell(lr++, 2).value = 'REFERENCIAS'
    ws.getCell(lr - 1, 2).font = { bold: true }
    for (const e of ESTADOS.filter((x) => x.id !== 'produccion')) {
      ws.getCell(lr, 2).value = e.nombre
      ws.getCell(lr, 3).fill = relleno(e.color)
      ws.getCell(lr, 3).border = borde
      lr++
    }
    ws.getColumn(1).width = 5
    ws.getColumn(2).width = 26
    for (let k = 3; k < colProm; k++) ws.getColumn(k).width = 5.5
    ws.getColumn(colProm).width = 8
    ws.getColumn(colProm + 1).width = 8
  }

  /* ── Asistencia: operario × mes ── */
  const as = wb.addWorksheet('Asistencia', { views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }] })
  const columnas = planillasTodas.map((p) => `${MESES_LARGOS[p.mes - 1].slice(0, 3)} ${String(p.anio).slice(2)}`)
  titulo(as, 'Asistencia por operario y mes', 'Faltas por mes · al final, el total de cada estado', columnas.length + 2 + ESTADOS.length)
  const ha = as.getRow(4)
  const estadosNoProd = ESTADOS.filter((e) => e.id !== 'produccion')
  ha.values = ['Operario', 'Activo', ...columnas.map((c) => `Faltas ${c}`), 'Días con producción', ...estadosNoProd.map((e) => e.nombre)]
  encabezado(ha)
  const nombresOp = new Map<string, string>()
  planillasTodas.forEach((p) => p.filas.forEach((f) => nombresOp.set(f.clave, f.nombre)))
  ;[...nombresOp.entries()]
    .sort((a, b) => a[1].localeCompare(b[1], 'es'))
    .forEach(([k, nombre], i) => {
      const op = d.operarios.find((o) => o.id === k)
      const filasOp = planillasTodas.map((p) => p.filas.find((f) => f.clave === k))
      const total = (e: EstadoDia) => filasOp.reduce((a, f) => a + (f?.conteo[e] ?? 0), 0)
      const row = as.getRow(5 + i)
      row.values = [
        nombre,
        op ? (op.activo ? 'Sí' : 'No') : '—',
        ...filasOp.map((f) => f?.conteo.falta ?? 0),
        filasOp.reduce((a, f) => a + (f?.diasProduccion ?? 0), 0),
        ...estadosNoProd.map((e) => total(e.id)),
      ]
      row.eachCell((c) => (c.border = borde))
    })
  as.getColumn(1).width = 26
  for (let k = 2; k <= columnas.length + 3 + estadosNoProd.length; k++) as.getColumn(k).width = 11

  /* ── Operarios por mes (% promedio) ── */
  const om = wb.addWorksheet('Operarios por mes', { views: [{ state: 'frozen', xSplit: 1, ySplit: 4 }] })
  titulo(om, '% promedio de cada operario por mes', 'Promedio de sus días con producción', columnas.length + 2)
  const hom = om.getRow(4)
  hom.values = ['Operario', ...columnas, 'Promedio']
  encabezado(hom)
  ;[...nombresOp.entries()]
    .sort((a, b) => a[1].localeCompare(b[1], 'es'))
    .forEach(([k, nombre], i) => {
      const r = 5 + i
      const row = om.getRow(r)
      row.values = [nombre, ...planillasTodas.map((p) => p.filas.find((f) => f.clave === k)?.promedio ?? null)]
      row.getCell(columnas.length + 2).value = { formula: `IFERROR(AVERAGE(B${r}:${colLetra(columnas.length + 1)}${r}),"")` }
      row.eachCell({ includeEmpty: true }, (c, n) => {
        c.border = borde
        if (n > 1) c.numFmt = '0.0'
      })
    })
  if (nombresOp.size && columnas.length) {
    om.addConditionalFormatting({
      ref: `B5:${colLetra(columnas.length + 1)}${4 + nombresOp.size}`,
      rules: [
        {
          type: 'colorScale',
          priority: 1,
          cfvo: [
            { type: 'num', value: 80 },
            { type: 'num', value: 92 },
            { type: 'num', value: 100 },
          ],
          color: [{ argb: 'FFF5C2BC' }, { argb: 'FFFFF2CC' }, { argb: 'FFD7EBDD' }],
        },
      ],
    })
  }
  om.getColumn(1).width = 26
  for (let k = 2; k <= columnas.length + 2; k++) om.getColumn(k).width = 9

  /* ── Registros (todo, una fila por registro) ── */
  const rg = wb.addWorksheet('Registros', { views: [{ state: 'frozen', ySplit: 1 }] })
  const filas = calcularFilas(d.registros, d.settings).sort((a, b) => a.reg.fecha.localeCompare(b.reg.fecha) || a.reg.operario.localeCompare(b.reg.operario))
  rg.columns = [
    { header: 'Fecha', key: 'fecha', width: 12 },
    { header: 'Operario', key: 'operario', width: 24 },
    { header: 'Estado del día', key: 'estado', width: 22 },
    { header: 'Motivo / notas', key: 'notas', width: 30 },
    { header: 'Proceso', key: 'proceso', width: 12 },
    { header: 'Pieza', key: 'pieza', width: 22 },
    { header: 'Estándar / h', key: 'std', width: 11 },
    { header: 'Entrada', key: 'entrada', width: 9 },
    { header: 'Salida', key: 'salida', width: 9 },
    { header: 'Min productivos', key: 'plan', width: 11 },
    { header: 'Min paradas', key: 'paradas', width: 11 },
    { header: 'Cantidad producida', key: 'buenas', width: 12 },
    { header: 'Con falla', key: 'falla', width: 10 },
    { header: 'Tipo de falla', key: 'tipoFalla', width: 18 },
    { header: 'Meta', key: 'meta', width: 10 },
    { header: '% del día', key: 'pct', width: 10 },
    { header: 'Cargado como', key: 'como', width: 14 },
    { header: 'Min perdidos', key: 'perd', width: 11 },
    { header: 'Origen', key: 'origen', width: 12 },
  ]
  encabezado(rg.getRow(1))
  for (const { reg, r } of filas) {
    const e = estadoDeRegistro(reg)
    const produce = tieneProduccion(reg)
    const row = rg.addRow({
      fecha: reg.fecha,
      operario: reg.operario,
      estado: INFO_ESTADO[e].nombre,
      notas: [reg.motivoAusencia, reg.notas].filter(Boolean).join(' · '),
      proceso: produce ? reg.proceso : '',
      pieza: produce ? reg.piezaNombre : '',
      std: produce && reg.estandarHora ? reg.estandarHora : null,
      entrada: produce ? reg.entrada : '',
      salida: produce ? reg.salida : '',
      plan: produce ? r.planificadoMin : null,
      paradas: produce ? r.paradasMin : null,
      buenas: produce && reg.cumplimientoDirecto == null ? reg.buenas : null,
      falla: produce && reg.defectuosas ? reg.defectuosas : null,
      tipoFalla: produce && reg.defectuosas ? (reg.tipoFalla ?? '') : '',
      meta: produce && reg.cumplimientoDirecto == null ? Math.round(r.meta) : null,
      pct: produce && r.cumplimiento != null ? Math.round(r.cumplimiento * 1000) / 10 : null,
      como: produce ? (reg.cumplimientoDirecto != null ? '% directo' : 'Cantidad') : '',
      perd: produce ? Math.round(Math.max(0, r.minutosPerdidos)) : null,
      origen: reg.origen ?? 'página',
    })
    if (!produce) row.getCell('estado').fill = relleno(reg.colorOriginal ?? INFO_ESTADO[e].color)
  }
  rg.autoFilter = { from: 'A1', to: { row: 1, column: rg.columnCount } }

  /* ── Operarios, Piezas, Configuración ── */
  const op = wb.addWorksheet('Operarios')
  op.columns = [
    { header: 'Nombre', key: 'n', width: 26 },
    { header: 'Legajo', key: 'l', width: 10 },
    { header: 'Sector', key: 's', width: 22 },
    { header: 'Activo', key: 'a', width: 8 },
    { header: 'Cuenta para el promedio', key: 'p', width: 12 },
  ]
  encabezado(op.getRow(1))
  d.operarios.forEach((o) => op.addRow({ n: o.nombre, l: o.legajo ?? '', s: o.sector ?? '', a: o.activo ? 'Sí' : 'No', p: o.productivo === false ? 'No' : 'Sí' }))

  const pz = wb.addWorksheet('Piezas')
  pz.columns = [
    { header: 'Proceso', key: 'p', width: 12 },
    { header: 'Pieza', key: 'n', width: 26 },
    { header: 'Medida', key: 'm', width: 9 },
    { header: 'Unidad', key: 'u', width: 9 },
    { header: 'Estándar / h', key: 'e', width: 12 },
    { header: 'Seg / unidad', key: 's', width: 12 },
    { header: 'Activa', key: 'a', width: 8 },
  ]
  encabezado(pz.getRow(1))
  d.piezas.forEach((p, i) => {
    pz.addRow({ p: p.proceso, n: p.nombre, m: p.medida ?? '', u: p.unidad, e: p.estandarHora, a: p.activa ? 'Sí' : 'No' })
    pz.getCell(`F${i + 2}`).value = { formula: `IFERROR(3600/E${i + 2},"")` }
    pz.getCell(`F${i + 2}`).numFmt = '0.0'
  })

  const cf = wb.addWorksheet('Configuración')
  cf.columns = [
    { header: 'Dato', key: 'k', width: 34 },
    { header: 'Valor', key: 'v', width: 40 },
  ]
  encabezado(cf.getRow(1))
  const s = d.settings
  ;[
    ['Horario habitual', `${s.turnoEntrada} a ${s.turnoSalida}`],
    ['Descansos', s.descansos.map((x) => `${x.nombre} ${x.minutos} min (${x.hora})`).join(', ')],
    ['Horas netas por jornada', netas],
    ['Se trabaja los sábados', s.trabajaSabado ? 'Sí' : 'No'],
    ['Costo por hora', s.costoHora],
    ['Verde desde (%)', s.umbralVerde],
    ['Amarillo desde (%)', s.umbralAmarillo],
    ['Motivos de parada', s.motivosParada.join(', ')],
    ['Motivos de falta', s.motivosAusencia.join(', ')],
  ].forEach(([k, v]) => cf.addRow({ k, v }))
  cf.addRow({})
  cf.addRow({ k: 'Cómo se calcula el % del día', v: 'Cantidad producida ÷ (estándar por hora × horas productivas). Horas productivas = salida − entrada − descansos.' })
  cf.addRow({ k: '% promedio (todos los días)', v: 'Promedio de todos los días con producción del mes; cada día pesa igual.' })
  cf.addRow({ k: '% promedio (como la planilla)', v: 'Promedio de los promedios de cada operario (así lo calculaba el Excel).' })

  // Para imprimir (auditorías): horizontal y ajustado al ancho de la hoja
  wb.eachSheet((ws) => {
    ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } }
    // Pie de auditoría en cada hoja impresa, como en la planilla original: código · revisión · fecha
    ws.headerFooter = {
      oddHeader: '&RPágina &P de &N',
      oddFooter: `&L&"-,Bold"${DOCUMENTO.codigo}&C&"-,Bold"${REVISION}&R&"-,Bold"${DOCUMENTO.fecha}`,
    }
  })
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer
}
