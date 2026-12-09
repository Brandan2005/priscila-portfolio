const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

/** Mes y año alcanzan para calcular la edad: el día no se pide ni se guarda. */
export function BirthField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [y = '', m = ''] = value.split('-')
  const now = new Date().getFullYear()
  const set = (yy: string, mm: string) => onChange(`${yy}-${mm}`)
  return (
    <fieldset className="birth">
      <legend>Fecha de nacimiento</legend>
      <select className="select" aria-label="Mes" value={m} onChange={(e) => set(y, e.target.value)}>
        <option value="">Mes</option>
        {MONTHS.map((x, i) => <option key={x} value={String(i + 1).padStart(2, '0')}>{x}</option>)}
      </select>
      <select className="select" aria-label="Año" value={y} onChange={(e) => set(e.target.value, m)}>
        <option value="">Año</option>
        {Array.from({ length: 100 }, (_, i) => String(now - 3 - i)).map((x) => <option key={x}>{x}</option>)}
      </select>
    </fieldset>
  )
}
