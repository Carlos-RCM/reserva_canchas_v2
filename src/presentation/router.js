/**
 * Enrutador hash ligero para navegación accesible entre vistas de la SPA.
 */

/**
 * Extrae el identificador de ruta desde un hash tipo "#canchas".
 * @param {string} hash
 * @param {Set<string>} validRoutes
 * @param {string} defaultRoute
 * @returns {string}
 */
export function resolveRouteFromHash(hash, validRoutes, defaultRoute) {
  const cleaned = typeof hash === 'string' ? hash.replace(/^#/, '').trim() : '';
  return validRoutes.has(cleaned) ? cleaned : defaultRoute;
}

/**
 * Inicializa la navegación por hash entre secciones [data-view] y enlaces [data-route].
 * @param {{
 *   defaultRoute?: string,
 *   navLinks: NodeListOf<HTMLAnchorElement> | HTMLAnchorElement[],
 *   viewSections: NodeListOf<HTMLElement> | HTMLElement[],
 *   onRouteChange?: (route: string) => void
 * }} options
 */
export function createHashRouter(options) {
  const {
    defaultRoute = 'disponibilidad',
    navLinks,
    viewSections,
    onRouteChange
  } = options;

  const links = Array.from(navLinks);
  const sections = Array.from(viewSections);
  const validRoutes = new Set(sections.map((section) => section.dataset.view).filter(Boolean));

  function applyRoute(route, moveFocus = false) {
    sections.forEach((section) => {
      const isMatch = section.dataset.view === route;
      section.hidden = !isMatch;
    });

    links.forEach((link) => {
      const isActive = link.dataset.route === route;
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (moveFocus) {
      const activeSection = sections.find((section) => section.dataset.view === route);
      const heading = activeSection ? activeSection.querySelector('h1') : null;
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: false });
      }
    }

    if (typeof onRouteChange === 'function') {
      onRouteChange(route);
    }
  }

  function handleHashChange(moveFocus = true) {
    const route = resolveRouteFromHash(window.location.hash, validRoutes, defaultRoute);
    applyRoute(route, moveFocus);
  }

  window.addEventListener('hashchange', () => handleHashChange(true));

  // Sincronización inicial sin robar el foco del usuario al cargar la página
  handleHashChange(false);

  return {
    navigate(route) {
      if (!validRoutes.has(route)) return;
      if (window.location.hash === `#${route}`) {
        applyRoute(route, true);
      } else {
        window.location.hash = route;
      }
    }
  };
}
