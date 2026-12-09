import { SLOT_STATE, SLOT_STATE_LABELS } from '../seed-preview-data.js';

const STATE_CSS_CLASS = Object.freeze({
  [SLOT_STATE.LIBRE]: 'slot-btn--libre',
  [SLOT_STATE.RESERVADO]: 'slot-btn--reservado',
  [SLOT_STATE.BLOQUEADO]: 'slot-btn--bloqueado',
  [SLOT_STATE.FIJO]: 'slot-btn--fijo',
  [SLOT_STATE.CERRADO]: 'slot-btn--cerrado'
});

/**
 * Construye el modelo visual de una celda combinando horario de apertura y datos semilla.
 * @param {object} court
 * @param {{ startTime: string, endTime: string }} timeSlot
 * @param {Map<string, object>} occupiedMap
 */
function resolvePreviewCell(court, timeSlot, occupiedMap) {
  const key = `${court.id}|${timeSlot.startTime}`;
  if (timeSlot.startTime < court.openTime || timeSlot.endTime > court.closeTime) {
    return {
      key,
      court,
      ...timeSlot,
      state: SLOT_STATE.CERRADO,
      summary: 'Fuera de horario',
      detail: `Horario operativo de ${court.name}: ${court.openTime} a ${court.closeTime}.`,
      sportLabel: court.sports.join(', ')
    };
  }

  const occupied = occupiedMap.get(key);
  if (occupied) {
    return {
      key,
      court,
      ...timeSlot,
      state: occupied.state,
      summary: occupied.summary,
      detail: occupied.detail,
      sportLabel: occupied.sportLabel
    };
  }

  return {
    key,
    court,
    ...timeSlot,
    state: SLOT_STATE.LIBRE,
    summary: 'Disponible',
    detail: 'Franja disponible en el catálogo semilla. La reserva interactiva se habilitará en Fase 1.',
    sportLabel: court.sports.join(', ')
  };
}

/**
 * Renderiza la grilla horaria semilla usando DOM seguro (sin innerHTML).
 * @param {HTMLElement} container
 * @param {{
 *   courts: object[],
 *   timeSlots: { startTime: string, endTime: string }[],
 *   occupiedSlots: object[],
 *   highlightStatus: string,
 *   selectedSlotKey: string | null,
 *   onSelectSlot: (slotInfo: object) => void
 * }} params
 */
export function renderScheduleGrid(container, params) {
  const {
    courts,
    timeSlots,
    occupiedSlots,
    highlightStatus,
    selectedSlotKey,
    onSelectSlot
  } = params;

  const occupiedMap = new Map(
    occupiedSlots.map((item) => [`${item.courtId}|${item.startTime}`, item])
  );

  const table = document.createElement('table');
  table.className = 'schedule-table';

  const caption = document.createElement('caption');
  caption.className = 'sr-only';
  caption.textContent = 'Grilla horaria semilla de disponibilidad por cancha y franja horaria';
  table.appendChild(caption);

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');

  const cornerTh = document.createElement('th');
  cornerTh.scope = 'col';
  cornerTh.textContent = 'Franja [inicio, fin)';
  headRow.appendChild(cornerTh);

  courts.forEach((court) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = court.name;

    const meta = document.createElement('span');
    meta.className = 'schedule-table__court-meta';
    meta.textContent = `${court.surface} · ${court.sports.join(' / ')}`;
    th.appendChild(meta);

    headRow.appendChild(th);
  });

  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  timeSlots.forEach((slot) => {
    const row = document.createElement('tr');

    const hourTh = document.createElement('th');
    hourTh.scope = 'row';
    hourTh.className = 'schedule-table__hour';
    hourTh.textContent = `${slot.startTime} – ${slot.endTime}`;
    row.appendChild(hourTh);

    courts.forEach((court) => {
      const cellInfo = resolvePreviewCell(court, slot, occupiedMap);
      const td = document.createElement('td');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slot-btn ${STATE_CSS_CLASS[cellInfo.state] ?? 'slot-btn--cerrado'}`;

      if (highlightStatus !== 'all' && cellInfo.state !== highlightStatus) {
        btn.classList.add('slot-btn--dimmed');
      }
      if (selectedSlotKey === cellInfo.key) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.setAttribute('aria-pressed', 'false');
      }

      const stateLabel = SLOT_STATE_LABELS[cellInfo.state] ?? cellInfo.state;
      btn.setAttribute(
        'aria-label',
        `${court.name}, ${slot.startTime} a ${slot.endTime}, estado ${stateLabel}: ${cellInfo.summary}`
      );

      const stateSpan = document.createElement('span');
      stateSpan.className = 'slot-btn__state';
      stateSpan.textContent = stateLabel;

      const detailSpan = document.createElement('span');
      detailSpan.className = 'slot-btn__detail';
      detailSpan.textContent = cellInfo.summary;

      btn.appendChild(stateSpan);
      btn.appendChild(detailSpan);

      btn.addEventListener('click', () => onSelectSlot(cellInfo));

      td.appendChild(btn);
      row.appendChild(td);
    });

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  container.replaceChildren(table);
}

/**
 * Renderiza el panel lateral de detalle para la franja seleccionada.
 * @param {HTMLElement} container
 * @param {object | null} slotInfo
 */
export function renderSlotDetail(container, slotInfo) {
  if (!slotInfo) return;

  const stateLabel = SLOT_STATE_LABELS[slotInfo.state] ?? slotInfo.state;

  const badge = document.createElement('span');
  badge.className = `badge status-badge--${slotInfo.state.toLowerCase()}`;
  if (slotInfo.state === SLOT_STATE.CERRADO) {
    badge.className = 'badge badge--neutral';
  }
  badge.textContent = stateLabel;

  const list = document.createElement('dl');
  list.className = 'meta-list';

  const entries = [
    ['Cancha', slotInfo.court.name],
    ['Superficie', slotInfo.court.surface],
    ['Modalidades', slotInfo.sportLabel],
    ['Horario', `${slotInfo.startTime} – ${slotInfo.endTime}`],
    ['Resumen', slotInfo.summary]
  ];

  entries.forEach(([label, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    list.appendChild(dt);
    list.appendChild(dd);
  });

  const note = document.createElement('p');
  note.className = 'muted-text';
  note.textContent = slotInfo.detail;

  container.replaceChildren(badge, list, note);
}
