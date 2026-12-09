/**
 * Constantes de dominio compartidas para el sistema de reserva de canchas.
 * Este módulo es puro y no depende de DOM ni de APIs del navegador.
 */

export const DEFAULT_TIMEZONE = 'America/La_Paz';
export const DEFAULT_CURRENCY = 'BOB';
export const MINUTES_PER_DAY = 1440;

export const RESERVATION_STATUS = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW'
});

export const PAYMENT_STATUS = Object.freeze({
  UNPAID: 'UNPAID',
  ADVANCE_PARTIAL: 'ADVANCE_PARTIAL',
  PAID: 'PAID'
});

export const PRICING_TYPE = Object.freeze({
  DAY: 'DAY',
  NIGHT: 'NIGHT',
  PROMOTIONAL: 'PROMOTIONAL'
});

export const BLOCK_REASON = Object.freeze({
  MAINTENANCE: 'MAINTENANCE',
  RAIN: 'RAIN',
  HAIL: 'HAIL',
  COLD: 'COLD',
  OTHER: 'OTHER'
});

export const PAYMENT_METHOD = Object.freeze({
  CASH: 'CASH',
  TRANSFER: 'TRANSFER',
  QR: 'QR',
  OTHER: 'OTHER'
});

export const RECURRING_EXCEPTION_TYPE = Object.freeze({
  CANCELLED: 'CANCELLED',
  RESCHEDULED: 'RESCHEDULED'
});
