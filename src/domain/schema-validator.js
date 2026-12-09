import {
  BLOCK_REASON,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  PRICING_TYPE,
  RECURRING_EXCEPTION_TYPE,
  RESERVATION_STATUS
} from './constants.js';
import { isValidMinorAmount } from './money.js';
import { isValidIsoDate, isValidTimeRange } from './time.js';

const RESERVATION_STATUS_VALUES = new Set(Object.values(RESERVATION_STATUS));
const PAYMENT_STATUS_VALUES = new Set(Object.values(PAYMENT_STATUS));
const PRICING_TYPE_VALUES = new Set(Object.values(PRICING_TYPE));
const BLOCK_REASON_VALUES = new Set(Object.values(BLOCK_REASON));
const PAYMENT_METHOD_VALUES = new Set(Object.values(PAYMENT_METHOD));
const EXCEPTION_TYPE_VALUES = new Set(Object.values(RECURRING_EXCEPTION_TYPE));

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function collectUniqueIds(items, label, errors) {
  const ids = new Set();
  if (!Array.isArray(items)) {
    errors.push(`${label} debe ser un arreglo.`);
    return ids;
  }
  items.forEach((item, index) => {
    if (!isPlainObject(item) || !isNonEmptyString(item.id)) {
      errors.push(`${label}[${index}] debe ser un objeto con id no vacío.`);
      return;
    }
    if (ids.has(item.id)) {
      errors.push(`${label} contiene un id duplicado: "${item.id}".`);
      return;
    }
    ids.add(item.id);
  });
  return ids;
}

function validateVenue(venue, errors) {
  if (!isPlainObject(venue)) {
    errors.push('venue debe ser un objeto.');
    return;
  }
  if (!isNonEmptyString(venue.id)) errors.push('venue.id es obligatorio.');
  if (!isNonEmptyString(venue.name)) errors.push('venue.name es obligatorio.');
  if (!isNonEmptyString(venue.timezone)) errors.push('venue.timezone es obligatorio.');
  if (!isNonEmptyString(venue.currency)) errors.push('venue.currency es obligatorio.');

  if (
    typeof venue.advancePercentage !== 'number' ||
    Number.isNaN(venue.advancePercentage) ||
    venue.advancePercentage < 0 ||
    venue.advancePercentage > 100
  ) {
    errors.push('venue.advancePercentage debe estar entre 0 y 100.');
  }

  if (
    !isPlainObject(venue.businessHours) ||
    !isValidTimeRange(venue.businessHours.openTime, venue.businessHours.closeTime)
  ) {
    errors.push('venue.businessHours debe tener un rango válido openTime < closeTime.');
  }

  if (!Number.isInteger(venue.defaultSlotDurationMinutes) || venue.defaultSlotDurationMinutes <= 0) {
    errors.push('venue.defaultSlotDurationMinutes debe ser un entero positivo.');
  }
}

function validateSports(sports, errors) {
  const sportIds = collectUniqueIds(sports, 'sports', errors);
  if (!Array.isArray(sports)) return sportIds;

  sports.forEach((sport, index) => {
    if (!isPlainObject(sport)) return;
    if (!isNonEmptyString(sport.name)) {
      errors.push(`sports[${index}].name es obligatorio.`);
    }
  });
  return sportIds;
}

function validateCourts(courts, sportIds, errors) {
  const courtIds = collectUniqueIds(courts, 'courts', errors);
  if (!Array.isArray(courts)) return courtIds;

  courts.forEach((court, index) => {
    if (!isPlainObject(court)) return;
    if (!isNonEmptyString(court.name)) errors.push(`courts[${index}].name es obligatorio.`);
    if (typeof court.active !== 'boolean') errors.push(`courts[${index}].active debe ser booleano.`);
    if (!isNonEmptyString(court.surface)) errors.push(`courts[${index}].surface es obligatorio.`);
    if (!Number.isInteger(court.capacity) || court.capacity <= 0) {
      errors.push(`courts[${index}].capacity debe ser un entero positivo.`);
    }
    if (!Array.isArray(court.sportIds) || court.sportIds.length === 0) {
      errors.push(`courts[${index}].sportIds debe tener al menos una modalidad.`);
    } else {
      court.sportIds.forEach((sportId) => {
        if (!sportIds.has(sportId)) {
          errors.push(`courts[${index}] referencia sportId inexistente: "${sportId}".`);
        }
      });
    }
    if (
      !isPlainObject(court.openingHours) ||
      !isValidTimeRange(court.openingHours.openTime, court.openingHours.closeTime)
    ) {
      errors.push(`courts[${index}].openingHours debe tener openTime < closeTime.`);
    }
  });
  return courtIds;
}

function validateOptionalRefs(item, label, index, courtIds, sportIds, errors) {
  if (item.courtId !== null && item.courtId !== undefined && !courtIds.has(item.courtId)) {
    errors.push(`${label}[${index}] referencia courtId inexistente: "${item.courtId}".`);
  }
  if (item.sportId !== null && item.sportId !== undefined && !sportIds.has(item.sportId)) {
    errors.push(`${label}[${index}] referencia sportId inexistente: "${item.sportId}".`);
  }
}

function validateUsageRules(usageRules, courtIds, sportIds, errors) {
  const ruleIds = collectUniqueIds(usageRules, 'usageRules', errors);
  if (!Array.isArray(usageRules)) return ruleIds;

  usageRules.forEach((rule, index) => {
    if (!isPlainObject(rule)) return;
    validateOptionalRefs(rule, 'usageRules', index, courtIds, sportIds, errors);
    if (!isNonEmptyString(rule.allowedFootwear)) {
      errors.push(`usageRules[${index}].allowedFootwear es obligatorio.`);
    }
    if (!Number.isInteger(rule.maxCapacity) || rule.maxCapacity <= 0) {
      errors.push(`usageRules[${index}].maxCapacity debe ser un entero positivo.`);
    }
    if (!isNonEmptyString(rule.ballType)) {
      errors.push(`usageRules[${index}].ballType es obligatorio.`);
    }
    if (typeof rule.mandatoryAcceptance !== 'boolean') {
      errors.push(`usageRules[${index}].mandatoryAcceptance debe ser booleano.`);
    }
    if (!Number.isInteger(rule.version) || rule.version < 1) {
      errors.push(`usageRules[${index}].version debe ser un entero >= 1.`);
    }
  });
  return ruleIds;
}

function validatePricingRules(pricingRules, courtIds, sportIds, errors) {
  collectUniqueIds(pricingRules, 'pricingRules', errors);
  if (!Array.isArray(pricingRules)) return;

  pricingRules.forEach((rule, index) => {
    if (!isPlainObject(rule)) return;
    if (!courtIds.has(rule.courtId)) {
      errors.push(`pricingRules[${index}] referencia courtId inexistente: "${rule.courtId}".`);
    }
    if (rule.sportId !== null && rule.sportId !== undefined && !sportIds.has(rule.sportId)) {
      errors.push(`pricingRules[${index}] referencia sportId inexistente: "${rule.sportId}".`);
    }
    if (!PRICING_TYPE_VALUES.has(rule.type)) {
      errors.push(`pricingRules[${index}].type inválido: "${rule.type}".`);
    }
    if (!isValidTimeRange(rule.startTime, rule.endTime)) {
      errors.push(`pricingRules[${index}] requiere startTime < endTime.`);
    }
    if (!isValidMinorAmount(rule.priceMinor)) {
      errors.push(`pricingRules[${index}].priceMinor debe ser entero >= 0.`);
    }
    if (!isValidIsoDate(rule.validFrom) || !isValidIsoDate(rule.validUntil) || rule.validFrom > rule.validUntil) {
      errors.push(`pricingRules[${index}] requiere rango de fechas validFrom <= validUntil.`);
    }
    if (typeof rule.active !== 'boolean') {
      errors.push(`pricingRules[${index}].active debe ser booleano.`);
    }
  });
}

function validateCustomer(customer, label, index, errors) {
  if (!isPlainObject(customer) || !isNonEmptyString(customer.name) || !isNonEmptyString(customer.phone)) {
    errors.push(`${label}[${index}].customer requiere name y phone no vacíos.`);
  }
}

function validateReservations(reservations, courtIds, sportIds, ruleIds, errors) {
  const reservationIds = collectUniqueIds(reservations, 'reservations', errors);
  if (!Array.isArray(reservations)) return reservationIds;

  reservations.forEach((res, index) => {
    if (!isPlainObject(res)) return;
    if (!courtIds.has(res.courtId)) {
      errors.push(`reservations[${index}] referencia courtId inexistente: "${res.courtId}".`);
    }
    if (!sportIds.has(res.sportId)) {
      errors.push(`reservations[${index}] referencia sportId inexistente: "${res.sportId}".`);
    }
    if (!isValidIsoDate(res.date)) {
      errors.push(`reservations[${index}].date debe tener formato YYYY-MM-DD válido.`);
    }
    if (!isValidTimeRange(res.startTime, res.endTime)) {
      errors.push(`reservations[${index}] requiere startTime < endTime.`);
    }
    validateCustomer(res.customer, 'reservations', index, errors);

    if (!RESERVATION_STATUS_VALUES.has(res.status)) {
      errors.push(`reservations[${index}].status inválido: "${res.status}".`);
    }
    if (!PAYMENT_STATUS_VALUES.has(res.paymentStatus)) {
      errors.push(`reservations[${index}].paymentStatus inválido: "${res.paymentStatus}".`);
    }
    if (!isValidMinorAmount(res.totalMinor) || !isValidMinorAmount(res.advanceRequiredMinor) || !isValidMinorAmount(res.paidMinor)) {
      errors.push(`reservations[${index}] contiene montos en centavos inválidos.`);
    } else {
      if (res.advanceRequiredMinor > res.totalMinor) {
        errors.push(`reservations[${index}].advanceRequiredMinor no puede exceder totalMinor.`);
      }
      if (res.paidMinor > res.totalMinor) {
        errors.push(`reservations[${index}].paidMinor no puede exceder totalMinor.`);
      }
    }
    if (!Array.isArray(res.acceptedRuleIds)) {
      errors.push(`reservations[${index}].acceptedRuleIds debe ser un arreglo.`);
    } else {
      res.acceptedRuleIds.forEach((ruleId) => {
        if (!ruleIds.has(ruleId)) {
          errors.push(`reservations[${index}] referencia acceptedRuleId inexistente: "${ruleId}".`);
        }
      });
    }
  });
  return reservationIds;
}

function validateRecurringBookings(recurringBookings, courtIds, sportIds, errors) {
  collectUniqueIds(recurringBookings, 'recurringBookings', errors);
  if (!Array.isArray(recurringBookings)) return;

  recurringBookings.forEach((rec, index) => {
    if (!isPlainObject(rec)) return;
    if (!courtIds.has(rec.courtId)) {
      errors.push(`recurringBookings[${index}] referencia courtId inexistente: "${rec.courtId}".`);
    }
    if (!sportIds.has(rec.sportId)) {
      errors.push(`recurringBookings[${index}] referencia sportId inexistente: "${rec.sportId}".`);
    }
    if (!Number.isInteger(rec.weekday) || rec.weekday < 0 || rec.weekday > 6) {
      errors.push(`recurringBookings[${index}].weekday debe estar entre 0 y 6.`);
    }
    if (!isValidTimeRange(rec.startTime, rec.endTime)) {
      errors.push(`recurringBookings[${index}] requiere startTime < endTime.`);
    }
    if (!isValidIsoDate(rec.validFrom) || !isValidIsoDate(rec.validUntil) || rec.validFrom > rec.validUntil) {
      errors.push(`recurringBookings[${index}] requiere validFrom <= validUntil.`);
    }
    validateCustomer(rec.customer, 'recurringBookings', index, errors);
    if (typeof rec.active !== 'boolean') {
      errors.push(`recurringBookings[${index}].active debe ser booleano.`);
    }
    if (!Array.isArray(rec.exceptions)) {
      errors.push(`recurringBookings[${index}].exceptions debe ser un arreglo.`);
    } else {
      rec.exceptions.forEach((exc, excIndex) => {
        if (!isPlainObject(exc) || !isValidIsoDate(exc.date) || !EXCEPTION_TYPE_VALUES.has(exc.type)) {
          errors.push(`recurringBookings[${index}].exceptions[${excIndex}] inválida.`);
        }
      });
    }
  });
}

function validateBlocks(blocks, courtIds, errors) {
  collectUniqueIds(blocks, 'blocks', errors);
  if (!Array.isArray(blocks)) return;

  blocks.forEach((block, index) => {
    if (!isPlainObject(block)) return;
    if (!courtIds.has(block.courtId)) {
      errors.push(`blocks[${index}] referencia courtId inexistente: "${block.courtId}".`);
    }
    if (!isValidIsoDate(block.date)) {
      errors.push(`blocks[${index}].date debe tener formato YYYY-MM-DD válido.`);
    }
    if (!isValidTimeRange(block.startTime, block.endTime)) {
      errors.push(`blocks[${index}] requiere startTime < endTime.`);
    }
    if (!BLOCK_REASON_VALUES.has(block.reason)) {
      errors.push(`blocks[${index}].reason inválido: "${block.reason}".`);
    }
  });
}

function validatePayments(payments, reservationIds, errors) {
  collectUniqueIds(payments, 'payments', errors);
  if (!Array.isArray(payments)) return;

  payments.forEach((payment, index) => {
    if (!isPlainObject(payment)) return;
    if (!reservationIds.has(payment.reservationId)) {
      errors.push(`payments[${index}] referencia reservationId inexistente: "${payment.reservationId}".`);
    }
    if (!isValidMinorAmount(payment.amountMinor) || payment.amountMinor <= 0) {
      errors.push(`payments[${index}].amountMinor debe ser entero > 0.`);
    }
    if (!PAYMENT_METHOD_VALUES.has(payment.method)) {
      errors.push(`payments[${index}].method inválido: "${payment.method}".`);
    }
  });
}

/**
 * Valida la integridad estructural y referencial completa de un dataset del sistema.
 * @param {unknown} dataset
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateDataset(dataset) {
  const errors = [];

  if (!isPlainObject(dataset)) {
    return { valid: false, errors: ['El dataset raíz debe ser un objeto JSON.'] };
  }

  if (!Number.isInteger(dataset.schemaVersion) || dataset.schemaVersion < 1) {
    errors.push('schemaVersion debe ser un entero >= 1.');
  }

  validateVenue(dataset.venue, errors);
  const sportIds = validateSports(dataset.sports, errors);
  const courtIds = validateCourts(dataset.courts, sportIds, errors);
  const ruleIds = validateUsageRules(dataset.usageRules, courtIds, sportIds, errors);
  validatePricingRules(dataset.pricingRules, courtIds, sportIds, errors);
  const reservationIds = validateReservations(dataset.reservations, courtIds, sportIds, ruleIds, errors);
  validateRecurringBookings(dataset.recurringBookings, courtIds, sportIds, errors);
  validateBlocks(dataset.blocks, courtIds, errors);
  validatePayments(dataset.payments, reservationIds, errors);

  return {
    valid: errors.length === 0,
    errors
  };
}
