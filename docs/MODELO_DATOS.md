# Modelo de datos conceptual

Validar el esquema final en Fase 0. Seed ficticio y editable.

## Predio/configuración
`id`, `name`, `timezone`, `currency`, `advancePercentage`, `businessHours`, `defaultSlotDuration`.

## Cancha
`id`, `name`, `active`, `surface`, `description`, `capacity`, `sportIds[]`, `openingHours`. Una cancha puede habilitar varias modalidades. Para evitar duplicidad, tarifas y reglas viven en sus propias colecciones normalizadas referenciadas por `courtId` / `sportId` (no embebidas dentro de la cancha).

## Modalidad
`id`, `name`, `description`, `defaultBallType`. Seed ilustrativo: Fútbol 7, Futsal, Vóley.

## Regla de uso
`id`, `courtId` opcional, `sportId` opcional, `surface` opcional, `allowedFootwear`, `maxCapacity`, `ballType`, `notes`, `mandatoryAcceptance`, `version`. Precedencia: regla específica (`courtId` + `sportId`) > por `courtId` > general por `surface` / `sportId`.

## Tarifa
`id`, `courtId`, `sportId` opcional, `type` DAY/NIGHT/PROMOTIONAL, `startTime`, `endTime`, `priceMinor` (centavos enteros), `validFrom`, `validUntil`, `priority`, `active`. Definir prioridad explícita si coinciden reglas.

## Reserva
`id`, `courtId`, `sportId`, `date`, `startTime`, `endTime`, `customer{name,phone}`, `status`, `totalMinor`, `advanceRequiredMinor`, `paidMinor`, `paymentStatus`, `acceptedRuleIds[]`, `acceptedAt`, `notes`, `createdAt`, `updatedAt`. Conservar snapshot/versión de normas aceptadas.

## Turno fijo
`id`, `courtId`, `sportId`, `weekday`, `startTime`, `endTime`, `validFrom`, `validUntil`, `customer`, `active`, `exceptions[]`. Convención `weekday`: `0` domingo a `6` sábado. Cada elemento de `exceptions[]` tiene estructura `{ date, type: 'CANCELLED' | 'RESCHEDULED', reason, rescheduledTo? }`. Los turnos fijos se proyectan en la grilla dentro de su vigencia (salvo fecha en `exceptions[]`) y pueden materializarse como reserva concreta al registrar asistencia o pago.

## Bloqueo
`id`, `courtId`, `date`, `startTime`, `endTime`, `reason` MAINTENANCE/RAIN/HAIL/COLD/OTHER, `description`, `createdAt`.

## Pago
`id`, `reservationId`, `amountMinor`, `method` CASH/TRANSFER/QR/OTHER, `paidAt`, `note`. Sin datos bancarios sensibles.

## Estados
Reserva: PENDING, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW.
Pago: UNPAID, ADVANCE_PARTIAL, PAID.

## Integridad
IDs únicos, referencias válidas, inicio anterior a fin, montos no negativos, pagos no mayores al total salvo decisión expresa. Canceladas no ocupan disponibilidad. Validar todo JSON importado antes de persistir.
