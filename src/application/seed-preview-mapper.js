import {
  BLOCK_REASON,
  PAYMENT_STATUS,
  RESERVATION_STATUS
} from '../domain/constants.js';
import { formatBobFromMinor } from '../domain/money.js';
import { formatMinutesToTime, parseTimeToMinutes } from '../domain/time.js';

const RESERVATION_STATUS_LABELS = Object.freeze({
  [RESERVATION_STATUS.PENDING]: 'Pendiente',
  [RESERVATION_STATUS.CONFIRMED]: 'Confirmada',
  [RESERVATION_STATUS.COMPLETED]: 'Completada',
  [RESERVATION_STATUS.CANCELLED]: 'Cancelada',
  [RESERVATION_STATUS.NO_SHOW]: 'No show'
});

const PAYMENT_STATUS_LABELS = Object.freeze({
  [PAYMENT_STATUS.UNPAID]: 'Pendiente',
  [PAYMENT_STATUS.ADVANCE_PARTIAL]: 'Anticipo parcial',
  [PAYMENT_STATUS.PAID]: 'Pagado'
});

const BLOCK_REASON_LABELS = Object.freeze({
  [BLOCK_REASON.MAINTENANCE]: 'Mantenimiento',
  [BLOCK_REASON.RAIN]: 'Lluvia',
  [BLOCK_REASON.HAIL]: 'Granizo',
  [BLOCK_REASON.COLD]: 'Frío intenso',
  [BLOCK_REASON.OTHER]: 'Otro bloqueo'
});

const WEEKDAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

function getUtcDateParts(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    year,
    monthIndex: month - 1,
    day,
    weekday: date.getUTCDay()
  };
}

function formatDateLabelEs(isoDate) {
  const { year, monthIndex, day, weekday } = getUtcDateParts(isoDate);
  return `${WEEKDAYS_ES[weekday]} ${day} de ${MONTHS_ES[monthIndex]} de ${year}`;
}

function buildTimeSlots(businessHours, slotDurationMinutes) {
  const openMin = parseTimeToMinutes(businessHours.openTime);
  const closeMin = parseTimeToMinutes(businessHours.closeTime);
  const slots = [];

  for (let current = openMin; current + slotDurationMinutes <= closeMin; current += slotDurationMinutes) {
    slots.push({
      startTime: formatMinutesToTime(current),
      endTime: formatMinutesToTime(current + slotDurationMinutes)
    });
  }
  return slots;
}

function pushOverlappingSlots(target, timeSlots, startTime, endTime, baseEntry) {
  const itemStart = parseTimeToMinutes(startTime);
  const itemEnd = parseTimeToMinutes(endTime);

  timeSlots.forEach((slot) => {
    const slotStart = parseTimeToMinutes(slot.startTime);
    const slotEnd = parseTimeToMinutes(slot.endTime);
    if (itemStart < slotEnd && slotStart < itemEnd) {
      target.push({
        ...baseEntry,
        startTime: slot.startTime,
        endTime: slot.endTime
      });
    }
  });
}

function resolveDefaultPreviewDate(dataset) {
  if (Array.isArray(dataset.reservations) && dataset.reservations.length > 0) {
    return dataset.reservations[0].date;
  }
  if (Array.isArray(dataset.blocks) && dataset.blocks.length > 0) {
    return dataset.blocks[0].date;
  }
  return '2026-12-10';
}

/**
 * Transforma un dataset validado de data/datos.json al modelo visual del shell Fase 0.
 * @param {object} dataset
 * @param {string} [previewDate]
 * @returns {object}
 */
export function mapDatasetToPreviewData(dataset, previewDate = resolveDefaultPreviewDate(dataset)) {
  const sportById = new Map(dataset.sports.map((sport) => [sport.id, sport]));
  const courtById = new Map(dataset.courts.map((court) => [court.id, court]));

  const courts = dataset.courts
    .filter((court) => court.active)
    .map((court) => ({
      id: court.id,
      name: court.name,
      surface: court.surface,
      capacity: court.capacity,
      sports: court.sportIds.map((id) => sportById.get(id)?.name ?? id),
      openTime: court.openingHours.openTime,
      closeTime: court.openingHours.closeTime
    }));

  const timeSlots = buildTimeSlots(
    dataset.venue.businessHours,
    dataset.venue.defaultSlotDurationMinutes
  );

  const occupiedSlots = [];
  const { weekday } = getUtcDateParts(previewDate);

  dataset.blocks
    .filter((block) => block.date === previewDate)
    .forEach((block) => {
      pushOverlappingSlots(occupiedSlots, timeSlots, block.startTime, block.endTime, {
        courtId: block.courtId,
        state: 'BLOQUEADO',
        summary: BLOCK_REASON_LABELS[block.reason] ?? block.reason,
        detail: block.description || 'Bloqueo operativo registrado.',
        sportLabel: 'Todas las modalidades'
      });
    });

  dataset.reservations
    .filter((res) => res.date === previewDate && res.status !== RESERVATION_STATUS.CANCELLED)
    .forEach((res) => {
      const statusLabel = RESERVATION_STATUS_LABELS[res.status] ?? res.status;
      const paymentLabel = PAYMENT_STATUS_LABELS[res.paymentStatus] ?? res.paymentStatus;
      const sportName = sportById.get(res.sportId)?.name ?? res.sportId;

      pushOverlappingSlots(occupiedSlots, timeSlots, res.startTime, res.endTime, {
        courtId: res.courtId,
        state: 'RESERVADO',
        summary: res.customer.name,
        detail: `Reserva ${statusLabel.toLowerCase()} · Pago: ${paymentLabel} (${formatBobFromMinor(res.paidMinor)} / ${formatBobFromMinor(res.totalMinor)}).`,
        sportLabel: sportName
      });
    });

  dataset.recurringBookings
    .filter((rec) => {
      if (!rec.active || rec.weekday !== weekday) return false;
      if (previewDate < rec.validFrom || previewDate > rec.validUntil) return false;
      const cancelledToday = rec.exceptions.some(
        (exc) => exc.date === previewDate && exc.type === 'CANCELLED'
      );
      return !cancelledToday;
    })
    .forEach((rec) => {
      const sportName = sportById.get(rec.sportId)?.name ?? rec.sportId;
      pushOverlappingSlots(occupiedSlots, timeSlots, rec.startTime, rec.endTime, {
        courtId: rec.courtId,
        state: 'FIJO',
        summary: rec.customer.name,
        detail: `Turno fijo semanal vigente (${rec.validFrom} a ${rec.validUntil}).`,
        sportLabel: sportName
      });
    });

  const demoReservations = dataset.reservations.map((res) => {
    const balanceMinor = Math.max(0, res.totalMinor - res.paidMinor);
    return {
      id: res.id,
      courtName: courtById.get(res.courtId)?.name ?? res.courtId,
      sportName: sportById.get(res.sportId)?.name ?? res.sportId,
      date: res.date,
      timeRange: `${res.startTime} – ${res.endTime}`,
      customerName: res.customer.name,
      reservationStatus: RESERVATION_STATUS_LABELS[res.status] ?? res.status,
      paymentStatus: PAYMENT_STATUS_LABELS[res.paymentStatus] ?? res.paymentStatus,
      totalLabel: formatBobFromMinor(res.totalMinor),
      paidLabel: formatBobFromMinor(res.paidMinor),
      balanceLabel: formatBobFromMinor(balanceMinor),
      note: res.notes || 'Sin notas adicionales.'
    };
  });

  return {
    previewDate,
    previewDateLabel: formatDateLabelEs(previewDate),
    venue: {
      name: dataset.venue.name,
      timezone: dataset.venue.timezone,
      currency: dataset.venue.currency,
      advancePercentage: dataset.venue.advancePercentage
    },
    courts,
    timeSlots,
    occupiedSlots,
    demoReservations
  };
}
