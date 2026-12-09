/**
 * Componente de navegación móvil accesible (toggle aria-expanded y cierre con Escape).
 */

/**
 * @param {{
 *   toggleButton: HTMLButtonElement | null,
 *   navElement: HTMLElement | null
 * }} options
 */
export function initMobileNav({ toggleButton, navElement }) {
  if (!toggleButton || !navElement) return;

  function setExpanded(isOpen) {
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    navElement.classList.toggle('is-open', isOpen);
  }

  toggleButton.addEventListener('click', () => {
    const isCurrentlyOpen = toggleButton.getAttribute('aria-expanded') === 'true';
    setExpanded(!isCurrentlyOpen);
  });

  navElement.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('a[data-route]')) {
      setExpanded(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleButton.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      toggleButton.focus();
    }
  });
}
