import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateDataset } from '../../src/domain/schema-validator.js';

function loadValidFixture() {
  const seedPath = resolve(process.cwd(), 'data/datos.json');
  return JSON.parse(readFileSync(seedPath, 'utf8'));
}

test('validateDataset acepta el catálogo semilla oficial sin errores', () => {
  const data = loadValidFixture();
  const result = validateDataset(data);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('validateDataset rechaza IDs duplicados y referencias inexistentes', () => {
  const data = loadValidFixture();
  data.courts.push({ ...data.courts[0] });
  data.reservations[0].courtId = 'court-inexistente';
  data.payments[0].reservationId = 'res-inexistente';

  const result = validateDataset(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('id duplicado')));
  assert.ok(result.errors.some((e) => e.includes('court-inexistente')));
  assert.ok(result.errors.some((e) => e.includes('res-inexistente')));
});

test('validateDataset rechaza horarios inválidos, pagos mayores al total y weekday inválido', () => {
  const data = loadValidFixture();
  data.pricingRules[0].startTime = '20:00';
  data.pricingRules[0].endTime = '18:00';
  data.reservations[0].paidMinor = data.reservations[0].totalMinor + 500;
  data.recurringBookings[0].weekday = 9;

  const result = validateDataset(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('startTime < endTime')));
  assert.ok(result.errors.some((e) => e.includes('paidMinor')));
  assert.ok(result.errors.some((e) => e.includes('weekday')));
});
