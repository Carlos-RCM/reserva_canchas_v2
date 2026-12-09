import { MINUTES_PER_DAY } from './constants.js';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

/**
 * Verifica si una cadena representa una fecha calendario válida en formato YYYY-MM-DD.
 * Usa Date.UTC para evitar desfases por zona horaria del entorno.
 */
export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

/**
 * Convierte una hora HH:mm (incluyendo 24:00 como cierre) a minutos enteros desde medianoche.
 * Retorna null si el formato o rango es inválido.
 */
export function parseTimeToMinutes(value) {
  if (typeof value !== 'string') return null;
  const match = TIME_PATTERN.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours === 24 && minutes === 0) {
    return MINUTES_PER_DAY;
  }
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  return hours * 60 + minutes;
}

/**
 * Verifica si una cadena es una hora válida en formato HH:mm.
 */
export function isValidTime(value) {
  return parseTimeToMinutes(value) !== null;
}

/**
 * Convierte minutos enteros desde medianoche [0, 1440] a formato HH:mm.
 */
export function formatMinutesToTime(totalMinutes) {
  if (!Number.isInteger(totalMinutes) || totalMinutes < 0 || totalMinutes > MINUTES_PER_DAY) {
    throw new RangeError('Los minutos deben ser un entero entre 0 y 1440.');
  }
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Verifica que el intervalo [startTime, endTime) sea válido y tenga inicio anterior al fin.
 */
export function isValidTimeRange(startTime, endTime) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  return start !== null && end !== null && start < end;
}
