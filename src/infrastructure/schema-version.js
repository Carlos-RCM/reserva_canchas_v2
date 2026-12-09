/**
 * Versionado del esquema de datos y clave base para almacenamiento local.
 */

export const CURRENT_SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'reserva_canchas_el_alto_v1';

/**
 * Evalúa si un dataset tiene una versión de esquema compatible con esta aplicación.
 * @param {unknown} dataset
 * @returns {{ compatible: boolean, reason?: string }}
 */
export function checkSchemaCompatibility(dataset) {
  if (typeof dataset !== 'object' || dataset === null || Array.isArray(dataset)) {
    return { compatible: false, reason: 'El esquema no es un objeto válido.' };
  }
  const version = dataset.schemaVersion;
  if (!Number.isInteger(version) || version < 1) {
    return { compatible: false, reason: 'schemaVersion ausente o inválido.' };
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    return {
      compatible: false,
      reason: `La versión del archivo (${version}) es superior a la soportada (${CURRENT_SCHEMA_VERSION}).`
    };
  }
  return { compatible: true };
}
