# Control de Producción · copia demo

**Industria · fábrica de cables**

👉 **[Entrar a la demo](https://priscila-demo-produccion.web.app)**

> Copia de **solo vista** hecha para el portfolio de Priscila Brandan. No usa la base de datos real: todo funciona con un Firebase simulado en el navegador y **datos ficticios**. El proyecto original es privado.

## El problema
La fábrica medía la producción con un Excel de 2019 que tenía errores de fórmulas, duplicados y no permitía comparar meses ni años.

## La solución
Una app que reemplaza el Excel: se carga lo que hizo cada operario y calcula el % de cumplimiento según la hora real de entrada, los minutos y pesos perdidos, y compara mes a mes y año contra año.

## Funcionalidades
- Carga completa y carga rápida pensada para planta
- Cálculo de cumplimiento según estándar por hora y horario real
- Paradas, descansos, piezas buenas y con falla
- Dashboard por año, mes, proceso y operario
- Asistencia: faltas, vacaciones y días sin producción
- Importación y exportación a Excel; nada se borra (versiones y papelera)

## Beneficios para el negocio
- Números confiables y comparables
- Visibilidad del costo de cada parada
- Sin depender de un archivo frágil

## Stack
- React + TypeScript + Vite, Tailwind CSS
- Dexie (IndexedDB) para funcionar sin internet
- Recharts, Motion, ExcelJS
- Firestore como motor opcional en tiempo real
- Vitest

## Arquitectura (alto nivel)
La capa de datos define una interfaz con dos motores intercambiables: local (IndexedDB) o Firestore con caché offline. Las pantallas no saben cuál se usa. Cada modificación guarda antes una versión del dato.

## Decisiones técnicas
- Auditoría del Excel antes de programar: se definió un modelo de cálculo corregido
- Sin función de borrar: la información de la empresa solo se anula y se puede restaurar
- La demo corre en modo local con el generador de ejemplo del propio proyecto (operarios ficticios)

## Capturas
![produccion-dashboard](../docs/capturas/produccion-dashboard.png)

## Cómo verla
- En vivo: https://priscila-demo-produccion.web.app — atajo para entrar directo a un panel: no tiene roles: se entra directo
- En local: `npm install && npm run dev` dentro de esta carpeta.
- Los datos de ejemplo están en `src/demo/config.js` y se restauran con "Entrar como… → Restaurar datos de ejemplo".

## Qué cambió respecto del original
- Se quitó toda configuración real (claves, URLs de backend, servidores y funciones).
- `firebase/*` apunta a `../_shared/mock-firebase` mediante un alias de Vite (`vite.config`).
- Se agregó la capa demo (`import 'demo-ui'`): banner, selector de rol y Pimbi.

---
Diseñada y desarrollada por **Priscila Brandan** · [PMB Desarrollo Web](https://pmbdesarrolloweb.com.ar) · [Portfolio](https://priscila-brandan-portfolio.web.app)
