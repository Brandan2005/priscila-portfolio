/**
 * MarketService.js
 * Centralized market data fetching (dólar, cripto).
 * Shared by Dashboard, Market and Subscriptions so we don't fire duplicate
 * requests to the same public APIs from every module.
 * Everything is cached in-memory for a short TTL.
 */

const TTL = 60_000; // 1 minute

const cache = {
  dolares: { data: null, time: 0 },
  crypto: {}, // keyed by symbol
};

const isFresh = (entry) => entry?.data && (Date.now() - entry.time) < TTL;

/** Full DolarAPI list: oficial, blue, bolsa (MEP), contadoconliqui (CCL), mayorista, cripto, tarjeta */
export async function fetchDolares() {
  if (isFresh(cache.dolares)) return cache.dolares.data;
  const res = await fetch('https://dolarapi.com/v1/dolares');
  if (!res.ok) throw new Error('DolarAPI error');
  const data = await res.json();
  cache.dolares = { data, time: Date.now() };
  return data;
}

export function getCasa(dolares, casa) {
  return dolares?.find(d => d.casa === casa) || null;
}

/** Averaged BTC/ETH price in ARS across every exchange CriptoYa tracks */
export async function fetchCrypto(symbol) {
  const key = symbol.toLowerCase();
  if (isFresh(cache.crypto[key])) return cache.crypto[key].data;
  const res = await fetch(`https://criptoya.com/api/${key}/ars/1`);
  if (!res.ok) throw new Error('CriptoYa error');
  const raw = await res.json();
  const entries = Object.values(raw).filter(e => e?.ask > 0 && e?.bid > 0);
  if (!entries.length) throw new Error('CriptoYa: sin cotizaciones');
  const avg = (field) => entries.reduce((s, e) => s + e[field], 0) / entries.length;
  const data = { ask: avg('ask'), bid: avg('bid'), sources: entries.length };
  cache.crypto[key] = { data, time: Date.now() };
  return data;
}
