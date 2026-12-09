import { createPortal } from 'react-dom'
import { DOCUMENTO, REVISION } from '../lib/documento'
import type { Settings } from '../data/types'
import { ESTADOS, INFO_ESTADO } from '../lib/estados'
import { n0, n1 } from '../lib/format'
import { MESES_LARGOS, type FilaPlanilla, type Planilla } from '../lib/planilla'

/**
 * La planilla del mes lista para imprimir en una hoja A4 apaisada (horizontal).
 * No se ve en pantalla: sólo aparece al imprimir (ver estilos @media print en index.css).
 * Si hay muchos operarios, sigue en otra hoja y repite el encabezado.
 */
export function PlanillaImprimible({ p, filas, settings, horasNetas }: { p: Planilla; filas: FilaPlanilla[]; settings: Settings; horasNetas: number }) {
  const color = (v: number) => (v >= settings.umbralVerde ? '#1f7a3d' : v >= settings.umbralAmarillo ? '#9a6b00' : '#b3261e')
  const enUso = ESTADOS.filter((e) => e.id !== 'produccion' && (p.conteo[e.id] ?? 0) > 0)
  // Promedio de cada día (columna), como ayuda para ver días malos
  const promDia = p.dias.map((d) => {
    const vs = filas.map((f) => f.celdas[d.fecha]?.valor).filter((v): v is number => v != null)
    return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null
  })
  const hoy = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })

  return createPortal(
    <div className="solo-impresion">
      <div className="imp-cabecera">
        <div>
          <div className="imp-titulo">
            Planilla de producción — {MESES_LARGOS[p.mes - 1]} {p.anio}
          </div>
          <div className="imp-sub">
            Promedio del mes (como la planilla): <b>{p.promedioDePromedios != null ? `${n1(p.promedioDePromedios)} %` : '—'}</b> · Promedio de todos los días:{' '}
            <b>{p.promedioDias != null ? `${n1(p.promedioDias)} %` : '—'}</b> · Días trabajados: <b>{p.dias.length}</b> · Faltas: <b>{p.conteo.falta ?? 0}</b> · Horas
            disponibles: <b>{n0(p.horasDisponibles)}</b> ({n1(horasNetas)} h netas por jornada)
          </div>
        </div>
        <div className="imp-codigo">
          {DOCUMENTO.codigo}
          <span>{REVISION}</span>
          <span>{DOCUMENTO.fecha}</span>
        </div>
      </div>

      <table className="imp-tabla">
        <colgroup>
          <col style={{ width: '6mm' }} />
          <col style={{ width: '38mm' }} />
          {p.dias.map((d) => (
            <col key={d.fecha} />
          ))}
          <col style={{ width: '13mm' }} />
          <col style={{ width: '10mm' }} />
        </colgroup>
        <thead>
          <tr>
            <th>Nº</th>
            <th className="imp-izq">Operario</th>
            {p.dias.map((d) => (
              <th key={d.fecha}>{d.dia}</th>
            ))}
            <th>%</th>
            <th>Faltas</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={f.clave}>
              <td className="imp-gris">{i + 1}</td>
              <td className="imp-izq imp-nombre">
                {f.nombre}
                {f.operario?.productivo === false && <span className="imp-gris"> (no cuenta)</span>}
              </td>
              {p.dias.map((d) => {
                const c = f.celdas[d.fecha]
                if (!c) return <td key={d.fecha} />
                if (c.valor != null)
                  return (
                    <td
                      key={d.fecha}
                      style={
                        c.estado !== 'produccion'
                          ? { background: c.color, color: INFO_ESTADO[c.estado].texto, fontWeight: 700 }
                          : { color: color(c.valor), fontWeight: 600 }
                      }
                    >
                      {Math.round(c.valor)}
                    </td>
                  )
                return <td key={d.fecha} style={{ background: c.color }} />
              })}
              <td style={{ fontWeight: 700, color: f.promedio != null ? color(f.promedio) : undefined }}>{f.promedio != null ? n1(f.promedio) : '—'}</td>
              <td style={{ fontWeight: f.conteo.falta ? 700 : 400, color: f.conteo.falta ? '#b3261e' : '#777' }}>{f.conteo.falta ?? 0}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            <td className="imp-izq">Promedio del día</td>
            {promDia.map((v, i) => (
              <td key={p.dias[i].fecha} style={{ color: v != null ? color(v) : undefined }}>
                {v != null ? Math.round(v) : ''}
              </td>
            ))}
            <td style={{ fontWeight: 700 }}>{p.promedioDePromedios != null ? n1(p.promedioDePromedios) : ''}</td>
            <td style={{ fontWeight: 700 }}>{p.conteo.falta ?? 0}</td>
          </tr>
        </tfoot>
      </table>

      {/* Pie de auditoría, como la fila lila de la planilla original: código · revisión · fecha */}
      <div className="imp-documento">
        <span>{DOCUMENTO.codigo}</span>
        <span>{REVISION}</span>
        <span>{DOCUMENTO.fecha}</span>
      </div>

      <div className="imp-pie">
        <div className="imp-leyenda">
          <span>
            <b>Número</b> = % del día ·{' '}
            {settings.umbralAmarillo >= settings.umbralVerde
              ? `verde: alcanzó (${settings.umbralVerde} % o más) · rojo: no alcanzó`
              : `verde ${settings.umbralVerde} % o más · amarillo ${settings.umbralAmarillo}–${settings.umbralVerde - 1} % · rojo menos de ${settings.umbralAmarillo} %`}
          </span>
          {enUso.map((e) => (
            <span key={e.id}>
              <i style={{ background: INFO_ESTADO[e.id].color }} /> {e.nombre} ({p.conteo[e.id]})
            </span>
          ))}
          <span>Vacío = sin cargar</span>
        </div>
        <div className="imp-firma">
          <span>Impreso el {hoy}</span>
          <span>Revisó: ______________________</span>
          <span>Firma: ______________________</span>
        </div>
      </div>

    </div>,
    document.body,
  )
}
