/**
 * Utilidades puras para manejo de dinero en centavos enteros (*Minor) en moneda BOB.
 */

/**
 * Verifica que un monto en centavos sea un entero seguro no negativo.
 */
export function isValidMinorAmount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

/**
 * Calcula un porcentaje sobre un monto en centavos usando redondeo Math.round.
 */
export function calculatePercentageMinor(totalMinor, percentage) {
  if (!isValidMinorAmount(totalMinor)) {
    throw new RangeError('El monto total en centavos debe ser un entero no negativo.');
  }
  if (typeof percentage !== 'number' || Number.isNaN(percentage) || percentage < 0 || percentage > 100) {
    throw new RangeError('El porcentaje debe estar entre 0 y 100.');
  }
  return Math.round((totalMinor * percentage) / 100);
}

/**
 * Formatea un monto en centavos a representación legible en bolivianos (ej. 12000 -> "Bs 120.00").
 */
export function formatBobFromMinor(amountMinor) {
  if (!isValidMinorAmount(amountMinor)) {
    throw new RangeError('El monto en centavos debe ser un entero no negativo.');
  }
  const major = (amountMinor / 100).toFixed(2);
  return `Bs ${major}`;
}
