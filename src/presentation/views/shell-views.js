/**
 * Renderizado de vistas secundarias de la Fase 0 (Canchas y Reservas de muestra).
 * Usa exclusivamente textContent para garantizar seguridad DOM.
 */

function createMetaRow(label, value) {
  const dt = document.createElement('dt');
  dt.textContent = label;
  const dd = document.createElement('dd');
  dd.textContent = value;
  return [dt, dd];
}

/**
 * Renderiza tarjetas semilla de canchas polifuncionales.
 * @param {HTMLElement | null} container
 * @param {object[]} courts
 */
function renderCourtsCards(container, courts) {
  if (!container) return;

  const cards = courts.map((court) => {
    const article = document.createElement('article');
    article.className = 'card';

    const header = document.createElement('div');
    header.className = 'card__header';

    const title = document.createElement('h2');
    title.className = 'card__title';
    title.textContent = court.name;

    const statusBadge = document.createElement('span');
    statusBadge.className = 'badge status-badge--libre';
    statusBadge.textContent = 'Activa (demo)';

    header.append(title, statusBadge);

    const body = document.createElement('div');
    body.className = 'card__body';

    const meta = document.createElement('dl');
    meta.className = 'meta-list';
    meta.append(
      ...createMetaRow('Superficie', court.surface),
      ...createMetaRow('Horario', `${court.openTime} – ${court.closeTime}`),
      ...createMetaRow('Aforo base', `${court.capacity} personas`)
    );

    const tags = document.createElement('div');
    tags.className = 'tag-row';
    court.sports.forEach((sport) => {
      const tag = document.createElement('span');
      tag.className = 'badge badge--neutral';
      tag.textContent = sport;
      tags.appendChild(tag);
    });

    body.append(meta, tags);

    const footer = document.createElement('div');
    footer.className = 'card__footer';
    footer.textContent = 'Edición de cancha, tarifas y reglas disponible en Fase 1.';

    article.append(header, body, footer);
    return article;
  });

  container.replaceChildren(...cards);
}

/**
 * Renderiza tarjetas semilla de reservas mostrando estados separados de reserva y pago.
 * @param {HTMLElement | null} container
 * @param {object[]} reservations
 */
function renderReservationsCards(container, reservations) {
  if (!container) return;

  const cards = reservations.map((res) => {
    const article = document.createElement('article');
    article.className = 'card';

    const header = document.createElement('div');
    header.className = 'card__header';

    const title = document.createElement('h2');
    title.className = 'card__title';
    title.textContent = res.customerName;

    const badge = document.createElement('span');
    badge.className = 'badge status-badge--reservado';
    badge.textContent = res.reservationStatus;

    header.append(title, badge);

    const body = document.createElement('div');
    body.className = 'card__body';

    const meta = document.createElement('dl');
    meta.className = 'meta-list';
    meta.append(
      ...createMetaRow('Cancha', res.courtName),
      ...createMetaRow('Modalidad', res.sportName),
      ...createMetaRow('Fecha y hora', `${res.date} · ${res.timeRange}`),
      ...createMetaRow('Estado de pago', res.paymentStatus),
      ...createMetaRow('Total / Pagado', `${res.totalLabel} / ${res.paidLabel}`),
      ...createMetaRow('Saldo pendiente', res.balanceLabel)
    );

    const note = document.createElement('p');
    note.className = 'muted-text';
    note.textContent = res.note;

    body.append(meta, note);

    const footer = document.createElement('div');
    footer.className = 'card__footer';
    footer.textContent = 'Registro de pagos y cambios de estado disponible en Fase 1.';

    article.append(header, body, footer);
    return article;
  });

  container.replaceChildren(...cards);
}

/**
 * Hidrata las vistas secundarias del shell con datos semilla.
 * @param {object} seedData
 */
export function renderSeedShellViews(seedData) {
  renderCourtsCards(document.getElementById('courts-cards-container'), seedData.courts);
  renderReservationsCards(
    document.getElementById('reservations-cards-container'),
    seedData.demoReservations
  );
}
