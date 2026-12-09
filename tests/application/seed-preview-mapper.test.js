import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mapDatasetToPreviewData } from '../../src/application/seed-preview-mapper.js';

function loadValidSeed() {
  const seedPath = resolve(process.cwd(), 'data/datos.json');
  return JSON.parse(readFileSync(seedPath, 'utf8'));
}

test('mapDatasetToPreviewData transforma data/datos.json en el formato de vista previa del shell', () => {
  const dataset = loadValidSeed();
  const preview = mapDatasetToPreviewData(dataset, '2026-12-10');

  assert.equal(preview.previewDate, '2026-12-10');
  assert.equal(preview.previewDateLabel, 'Jueves 10 de diciembre de 2026');
  assert.equal(preview.venue.name, 'Complejo Deportivo El Alto (Demo)');
  assert.equal(preview.courts.length, 3);
  assert.deepEqual(preview.courts[0].sports, ['Fútbol 7', 'Futsal']);
  assert.equal(preview.timeSlots.length, 16);
  assert.equal(preview.timeSlots[0].startTime, '07:00');
  assert.equal(preview.timeSlots[15].endTime, '23:00');

  // 1 bloqueo + 2 reservas + 1 turno fijo (jueves = weekday 4)
  assert.equal(preview.occupiedSlots.length, 4);
  assert.ok(preview.occupiedSlots.some((s) => s.state === 'BLOQUEADO' && s.courtId === 'court-1'));
  assert.ok(preview.occupiedSlots.some((s) => s.state === 'RESERVADO' && s.courtId === 'court-1'));
  assert.ok(preview.occupiedSlots.some((s) => s.state === 'RESERVADO' && s.courtId === 'court-2'));
  assert.ok(preview.occupiedSlots.some((s) => s.state === 'FIJO' && s.courtId === 'court-3'));

  assert.equal(preview.demoReservations.length, 2);
  assert.equal(preview.demoReservations[0].totalLabel, 'Bs 120.00');
  assert.equal(preview.demoReservations[0].paidLabel, 'Bs 36.00');
  assert.equal(preview.demoReservations[0].balanceLabel, 'Bs 84.00');
});

test('mapDatasetToPreviewData omite reservas canceladas y excepciones canceladas de turno fijo', () => {
  const dataset = loadValidSeed();
  dataset.reservations[0].status = 'CANCELLED';
  dataset.recurringBookings[0].exceptions.push({
    date: '2026-12-10',
    type: 'CANCELLED',
    reason: 'Feriado demo'
  });

  const preview = mapDatasetToPreviewData(dataset, '2026-12-10');
  assert.equal(preview.occupiedSlots.some((s) => s.courtId === 'court-1' && s.state === 'RESERVADO'), false);
  assert.equal(preview.occupiedSlots.some((s) => s.courtId === 'court-3' && s.state === 'FIJO'), false);
});
