import { describe, expect, it } from 'vitest'
import { SETTINGS_INICIALES, migrarSettings } from '../data/seed'
import { aplicarCategorias, ESTADOS_ELEGIBLES, INFO_ESTADO } from './estados'

describe('categorías del día', () => {
  it('una configuración vieja recibe "Improductivo" (naranja) sin perder nada', () => {
    const vieja = migrarSettings({ ...SETTINGS_INICIALES, version: 4, categoriasPropias: undefined, motivosParada: ['X'] })
    expect(vieja.categoriasPropias?.map((c) => c.id)).toEqual(['improductivo'])
    expect(vieja.motivosParada).toEqual(['X'])
  })

  it('aplica nombres, categorías propias y las que no se usan', () => {
    aplicarCategorias({
      ...SETTINGS_INICIALES,
      textosEstados: { vacaciones: { nombre: 'Vacas', activa: false } },
    })
    expect(INFO_ESTADO.improductivo.color).toBe('#FF9900')
    expect(INFO_ESTADO.improductivo.texto).toBe('#1C1A17')
    expect(INFO_ESTADO.vacaciones.nombre).toBe('Vacas')
    expect(INFO_ESTADO.vacaciones.color).toBe('#008080') // el color de la planilla no cambia
    expect(ESTADOS_ELEGIBLES.some((e) => e.id === 'improductivo')).toBe(true)
    expect(ESTADOS_ELEGIBLES.some((e) => e.id === 'vacaciones')).toBe(false)
    // Un estado desconocido no rompe la página: se ve como "Otro"
    expect(INFO_ESTADO['no-existe' as 'otro'].id).toBe('otro')
    aplicarCategorias(SETTINGS_INICIALES)
  })
})
