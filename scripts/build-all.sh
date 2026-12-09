#!/usr/bin/env bash
# Instala dependencias y construye todas las copias demo (cada una queda en su carpeta dist/).
set -euo pipefail
cd "$(dirname "$0")/.."
for d in StudioByLo-copia LaRed-copia torija-copia mundogas-copia ServiciosPMB-copia Baterias-copia Gestor-pmb-copia CalculadoraPapa-copia PaginaIngles-copia; do
  echo "▶ $d"
  (cd "$d" && { [ -d node_modules ] || npm install --no-audit --no-fund; } && npm run build >/dev/null)
done
echo "✓ Todas las demos construidas"
