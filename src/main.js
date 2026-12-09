import { mapDatasetToPreviewData } from './application/seed-preview-mapper.js';
import { loadSeedDataset } from './infrastructure/seed-loader.js';
import { SEED_PREVIEW_DATA } from './presentation/seed-preview-data.js';
import { initPresentationShell } from './presentation/shell-bootstrap.js';

/**
 * Actualiza el indicador visual de carga del catálogo semilla usando textContent seguro.
 * @param {string} message
 */
function updateSeedStatusBanner(message) {
  const statusEl = document.getElementById('seed-status-note');
  if (statusEl) {
    statusEl.textContent = message;
  }
}

/**
 * Punto único de composición para la Fase 0.
 * Carga y valida data/datos.json y lo inyecta en la capa de presentación.
 */
export async function bootstrapApp() {
  const seedResult = await loadSeedDataset({ url: './data/datos.json' });

  if (seedResult.ok) {
    const previewData = mapDatasetToPreviewData(seedResult.data);
    initPresentationShell(previewData);
    updateSeedStatusBanner(
      `Catálogo semilla validado desde data/datos.json (esquema v${seedResult.data.schemaVersion} · ${previewData.courts.length} canchas activas).`
    );
    return { source: 'seed-json', ok: true };
  }

  initPresentationShell(SEED_PREVIEW_DATA);
  const reason = seedResult.errors[0] || 'Error desconocido';
  updateSeedStatusBanner(
    `Vista previa cargada con respaldo local de shell (no se pudo leer data/datos.json: ${reason}).`
  );
  return { source: 'fallback-preview', ok: false, errors: seedResult.errors };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bootstrapApp();
    });
  } else {
    bootstrapApp();
  }
}
