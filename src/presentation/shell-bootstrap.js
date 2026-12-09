import { initMobileNav } from './components/nav.js';
import { createHashRouter } from './router.js';
import { SEED_PREVIEW_DATA } from './seed-preview-data.js';
import { initAvailabilityView } from './views/availability-view.js';
import { renderSeedShellViews } from './views/shell-views.js';

/**
 * Inicializa el shell de presentación de Fase 0.
 * Reutilizable desde src/main.js cuando se integre en el Issue #3.
 * @param {object} [seedData]
 */
export function initPresentationShell(seedData = SEED_PREVIEW_DATA) {
  initMobileNav({
    toggleButton: document.getElementById('nav-toggle-btn'),
    navElement: document.getElementById('nav-principal')
  });

  createHashRouter({
    defaultRoute: 'disponibilidad',
    navLinks: document.querySelectorAll('#nav-principal a[data-route]'),
    viewSections: document.querySelectorAll('main section[data-view]')
  });

  initAvailabilityView({ seedData });
  renderSeedShellViews(seedData);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initPresentationShell());
  } else {
    initPresentationShell();
  }
}
