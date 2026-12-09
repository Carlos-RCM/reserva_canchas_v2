/**
 * Datos de muestra puramente visuales para la Fase 0 (Shell UI).
 * Reflejan la estructura de data/datos.json sin acoplar presentation a infrastructure.
 */

export const SLOT_STATE = Object.freeze({
  LIBRE: 'LIBRE',
  RESERVADO: 'RESERVADO',
  BLOQUEADO: 'BLOQUEADO',
  FIJO: 'FIJO',
  CERRADO: 'CERRADO'
});

export const SLOT_STATE_LABELS = Object.freeze({
  [SLOT_STATE.LIBRE]: 'Libre',
  [SLOT_STATE.RESERVADO]: 'Reservado',
  [SLOT_STATE.BLOQUEADO]: 'Bloqueado',
  [SLOT_STATE.FIJO]: 'Fijo',
  [SLOT_STATE.CERRADO]: 'Cerrado'
});

export const SEED_PREVIEW_DATA = Object.freeze({
  previewDate: '2026-12-10',
  previewDateLabel: 'Jueves 10 de diciembre de 2026',
  venue: {
    name: 'Complejo Deportivo El Alto (Demo)',
    timezone: 'America/La_Paz',
    currency: 'BOB',
    advancePercentage: 30
  },
  courts: [
    {
      id: 'court-1',
      name: 'Cancha Polifuncional 1',
      surface: 'Césped sintético',
      capacity: 14,
      sports: ['Fútbol 7', 'Futsal'],
      openTime: '07:00',
      closeTime: '23:00'
    },
    {
      id: 'court-2',
      name: 'Cancha Techada 2',
      surface: 'Piso deportivo liso',
      capacity: 12,
      sports: ['Futsal', 'Vóley'],
      openTime: '08:00',
      closeTime: '22:00'
    },
    {
      id: 'court-3',
      name: 'Cancha Sintética 3',
      surface: 'Césped sintético',
      capacity: 14,
      sports: ['Fútbol 7'],
      openTime: '07:00',
      closeTime: '23:00'
    }
  ],
  timeSlots: [
    { startTime: '07:00', endTime: '08:00' },
    { startTime: '08:00', endTime: '09:00' },
    { startTime: '09:00', endTime: '10:00' },
    { startTime: '10:00', endTime: '11:00' },
    { startTime: '11:00', endTime: '12:00' },
    { startTime: '12:00', endTime: '13:00' },
    { startTime: '13:00', endTime: '14:00' },
    { startTime: '14:00', endTime: '15:00' },
    { startTime: '15:00', endTime: '16:00' },
    { startTime: '16:00', endTime: '17:00' },
    { startTime: '17:00', endTime: '18:00' },
    { startTime: '18:00', endTime: '19:00' },
    { startTime: '19:00', endTime: '20:00' },
    { startTime: '20:00', endTime: '21:00' },
    { startTime: '21:00', endTime: '22:00' },
    { startTime: '22:00', endTime: '23:00' }
  ],
  occupiedSlots: [
    {
      courtId: 'court-1',
      startTime: '14:00',
      endTime: '15:00',
      state: SLOT_STATE.BLOQUEADO,
      summary: 'Mantenimiento',
      detail: 'Cepillado preventivo de césped sintético (demo).',
      sportLabel: 'Todas las modalidades'
    },
    {
      courtId: 'court-1',
      startTime: '19:00',
      endTime: '20:00',
      state: SLOT_STATE.RESERVADO,
      summary: 'Equipo Demo Los Andes',
      detail: 'Reserva confirmada con anticipo parcial (Bs 36.00 / Bs 120.00).',
      sportLabel: 'Fútbol 7'
    },
    {
      courtId: 'court-2',
      startTime: '18:00',
      endTime: '19:00',
      state: SLOT_STATE.RESERVADO,
      summary: 'Club Demo Illimani',
      detail: 'Reserva pendiente de seña (Bs 0.00 / Bs 100.00).',
      sportLabel: 'Vóley'
    },
    {
      courtId: 'court-3',
      startTime: '20:00',
      endTime: '21:00',
      state: SLOT_STATE.FIJO,
      summary: 'Liga Demo Jueves',
      detail: 'Turno fijo semanal vigente los jueves (dic 2026 – mar 2027).',
      sportLabel: 'Fútbol 7'
    }
  ],
  demoReservations: [
    {
      id: 'res-demo-1',
      courtName: 'Cancha Polifuncional 1',
      sportName: 'Fútbol 7',
      date: '2026-12-10',
      timeRange: '19:00 – 20:00',
      customerName: 'Equipo Demo Los Andes',
      reservationStatus: 'Confirmada',
      paymentStatus: 'Anticipo parcial',
      totalLabel: 'Bs 120.00',
      paidLabel: 'Bs 36.00',
      balanceLabel: 'Bs 84.00',
      note: 'Registro manual de seña demo por QR.'
    },
    {
      id: 'res-demo-2',
      courtName: 'Cancha Techada 2',
      sportName: 'Vóley',
      date: '2026-12-10',
      timeRange: '18:00 – 19:00',
      customerName: 'Club Demo Illimani',
      reservationStatus: 'Pendiente',
      paymentStatus: 'Pendiente',
      totalLabel: 'Bs 100.00',
      paidLabel: 'Bs 0.00',
      balanceLabel: 'Bs 100.00',
      note: 'Reserva demo pendiente de seña.'
    }
  ]
});
