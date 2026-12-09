import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadSeedDataset, parseAndValidateDataset } from '../../src/infrastructure/seed-loader.js';

test('parseAndValidateDataset valida el archivo real data/datos.json', () => {
  const raw = readFileSync(resolve(process.cwd(), 'data/datos.json'), 'utf8');
  const result = parseAndValidateDataset(raw);
  assert.equal(result.ok, true);
  assert.equal(result.data.venue.timezone, 'America/La_Paz');
  assert.equal(result.data.venue.currency, 'BOB');
});

test('parseAndValidateDataset rechaza JSON corrupto o versión superior sin lanzar excepción', () => {
  const corrupt = parseAndValidateDataset('{ invalid json');
  assert.equal(corrupt.ok, false);
  assert.ok(corrupt.errors[0].includes('JSON inválido'));

  const futureVersion = parseAndValidateDataset(JSON.stringify({ schemaVersion: 99 }));
  assert.equal(futureVersion.ok, false);
  assert.ok(futureVersion.errors[0].includes('superior a la soportada'));
});

test('loadSeedDataset funciona con fetcher inyectado y maneja errores HTTP/red', async () => {
  const raw = readFileSync(resolve(process.cwd(), 'data/datos.json'), 'utf8');

  const okRes = await loadSeedDataset({
    fetcher: async () => ({ ok: true, status: 200, text: async () => raw })
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.data.courts.length, 3);

  const notFoundRes = await loadSeedDataset({
    fetcher: async () => ({ ok: false, status: 404, text: async () => '' })
  });
  assert.equal(notFoundRes.ok, false);
  assert.ok(notFoundRes.errors[0].includes('404'));

  const networkFail = await loadSeedDataset({
    fetcher: async () => {
      throw new Error('Sin conexión');
    }
  });
  assert.equal(networkFail.ok, false);
  assert.ok(networkFail.errors[0].includes('Sin conexión'));
});
