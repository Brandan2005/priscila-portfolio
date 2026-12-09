// Prueba de punta a punta con la planilla real (si está el archivo en la carpeta de pruebas locales)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PIEZAS_INICIALES, SETTINGS_INICIALES } from '../data/seed'
import { armarExcel, leerPlanillaExcel } from './excel'

const RUTA = process.env.PLANILLA_XLSX ?? ''

describe.skipIf(!RUTA || !existsSync(RUTA))('Excel: leer planilla real y volver a exportar', () => {
  it('lee los 3652 registros y arma el libro', async () => {
    const buf = readFileSync(RUTA)
    const file = new File([buf], 'PRODUCCION_2026.xlsx')
    const r = await leerPlanillaExcel(file)
    expect(r.registros.length).toBe(3652)
    expect(r.registros.filter((x) => x.estadoDia === 'falta').length).toBe(100)
    const out = await armarExcel({ registros: r.registros, operarios: r.operarios, piezas: PIEZAS_INICIALES, settings: SETTINGS_INICIALES })
    expect(out.byteLength).toBeGreaterThan(10000)
    if (process.env.PLANILLA_SALIDA) writeFileSync(process.env.PLANILLA_SALIDA, Buffer.from(out))
  }, 60000)
})
