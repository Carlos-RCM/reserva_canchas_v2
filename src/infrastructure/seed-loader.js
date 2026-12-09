import { validateDataset } from '../domain/schema-validator.js';
import { checkSchemaCompatibility } from './schema-version.js';

export const DEFAULT_SEED_URL = './data/datos.json';

/**
 * Parsea una cadena JSON en memoria y valida compatibilidad e integridad antes de usarla.
 * @param {string} rawJson
 * @returns {{ ok: true, data: object } | { ok: false, errors: string[] }}
 */
export function parseAndValidateDataset(rawJson) {
  if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
    return { ok: false, errors: ['El contenido JSON está vacío.'] };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    return { ok: false, errors: [`JSON inválido: ${error.message}`] };
  }

  const compat = checkSchemaCompatibility(parsed);
  if (!compat.compatible) {
    return { ok: false, errors: [compat.reason] };
  }

  const validation = validateDataset(parsed);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  return { ok: true, data: parsed };
}

/**
 * Carga y valida el catálogo semilla desde una URL usando fetch inyectable.
 * @param {{ url?: string, fetcher?: typeof fetch }} [options]
 * @returns {Promise<{ ok: true, data: object } | { ok: false, errors: string[] }>}
 */
export async function loadSeedDataset(options = {}) {
  const { url = DEFAULT_SEED_URL, fetcher = globalThis.fetch } = options;

  if (typeof fetcher !== 'function') {
    return { ok: false, errors: ['No existe una función fetch disponible para cargar el catálogo seed.'] };
  }

  let response;
  try {
    response = await fetcher(url);
  } catch (error) {
    return { ok: false, errors: [`Error al solicitar el catálogo seed: ${error.message}`] };
  }

  if (!response || !response.ok) {
    const status = response ? response.status : 'desconocido';
    return { ok: false, errors: [`No se pudo cargar ${url} (estado HTTP ${status}).`] };
  }

  let rawText;
  try {
    rawText = await response.text();
  } catch (error) {
    return { ok: false, errors: [`Error leyendo respuesta de ${url}: ${error.message}`] };
  }

  return parseAndValidateDataset(rawText);
}
