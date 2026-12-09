import { renderScheduleGrid, renderSlotDetail } from '../components/schedule-grid.js';

/**
 * Inicializa la vista de disponibilidad y grilla semilla de Fase 0.
 * @param {{ seedData: object }} options
 */
export function initAvailabilityView({ seedData }) {
  const gridContainer = document.getElementById('schedule-grid-container');
  const detailContainer = document.getElementById('slot-detail-body');
  const courtSelect = document.getElementById('filter-court');
  const statusSelect = document.getElementById('filter-status');

  if (!gridContainer || !detailContainer || !courtSelect || !statusSelect) {
    return;
  }

  const state = {
    courtId: 'all',
    highlightStatus: 'all',
    selectedSlotKey: null,
    selectedSlotInfo: null
  };

  // Poblar filtro de canchas desde la semilla visual
  const defaultOption = document.createElement('option');
  defaultOption.value = 'all';
  defaultOption.textContent = `Todas las canchas (${seedData.courts.length})`;
  const courtOptions = [defaultOption];

  seedData.courts.forEach((court) => {
    const option = document.createElement('option');
    option.value = court.id;
    option.textContent = court.name;
    courtOptions.push(option);
  });
  courtSelect.replaceChildren(...courtOptions);

  function render() {
    const visibleCourts =
      state.courtId === 'all'
        ? seedData.courts
        : seedData.courts.filter((court) => court.id === state.courtId);

    renderScheduleGrid(gridContainer, {
      courts: visibleCourts,
      timeSlots: seedData.timeSlots,
      occupiedSlots: seedData.occupiedSlots,
      highlightStatus: state.highlightStatus,
      selectedSlotKey: state.selectedSlotKey,
      onSelectSlot(slotInfo) {
        state.selectedSlotKey = slotInfo.key;
        state.selectedSlotInfo = slotInfo;
        renderSlotDetail(detailContainer, slotInfo);
        render();
      }
    });
  }

  courtSelect.addEventListener('change', (event) => {
    state.courtId = event.target.value;
    render();
  });

  statusSelect.addEventListener('change', (event) => {
    state.highlightStatus = event.target.value;
    render();
  });

  render();
}
