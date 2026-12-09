import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMinutesToTime,
  isValidIsoDate,
  isValidTime,
  isValidTimeRange,
  parseTimeToMinutes
} from '../../src/domain/time.js';
import {
  calculatePercentageMinor,
  formatBobFromMinor,
  isValidMinorAmount
} from '../../src/domain/money.js';

test('time.js valida fechas ISO reales y rechaza fechas inexistentes', () => {
  assert.equal(isValidIsoDate('2026-12-09'), true);
  assert.equal(isValidIsoDate('2024-02-29'), true);
  assert.equal(isValidIsoDate('2026-02-29'), false);
  assert.equal(isValidIsoDate('2026-13-01'), false);
  assert.equal(isValidIsoDate('09-12-2026'), false);
});

test('time.js convierte HH:mm a minutos enteros y valida rangos [inicio, fin)', () => {
  assert.equal(parseTimeToMinutes('00:00'), 0);
  assert.equal(parseTimeToMinutes('19:30'), 1170);
  assert.equal(parseTimeToMinutes('24:00'), 1440);
  assert.equal(parseTimeToMinutes('24:30'), null);
  assert.equal(isValidTime('23:59'), true);
  assert.equal(isValidTime('99:00'), false);

  assert.equal(formatMinutesToTime(1140), '19:00');
  assert.equal(isValidTimeRange('19:00', '20:00'), true);
  assert.equal(isValidTimeRange('20:00', '20:00'), false);
  assert.equal(isValidTimeRange('21:00', '20:00'), false);
});

test('money.js valida centavos enteros, calcula porcentajes con Math.round y formatea Bs', () => {
  assert.equal(isValidMinorAmount(0), true);
  assert.equal(isValidMinorAmount(12000), true);
  assert.equal(isValidMinorAmount(-100), false);
  assert.equal(isValidMinorAmount(12.5), false);

  assert.equal(calculatePercentageMinor(12000, 30), 3600);
  assert.equal(calculatePercentageMinor(101, 33), 33);
  assert.equal(formatBobFromMinor(12050), 'Bs 120.50');
});
