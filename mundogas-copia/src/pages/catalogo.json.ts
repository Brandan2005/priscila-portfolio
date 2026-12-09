// Se publica como /catalogo.json: las islas lo descargan una sola vez (el navegador lo cachea).
import { PRODUCTOS } from '../lib/catalogo';

export const GET = () =>
  new Response(JSON.stringify(PRODUCTOS), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
