# Fases y reparto GitHub para dos integrantes

## Responsabilidades iniciales
- Integrante A: dominio, modelo, validaciones, disponibilidad, pagos, persistencia y pruebas.
- Integrante B: HTML/CSS, navegación, grilla, formularios, paneles, filtros y accesibilidad.
- Ambos: revisión cruzada, integración y pruebas; pueden rotar áreas en fases posteriores.

## Fase 0
A: esquema JSON de predio/canchas polifuncionales/modalidades/reglas/tarifas; validaciones base; pruebas del modelo.
B: shell HTML y navegación; tokens CSS y layout responsive; componentes/estados visuales y grilla semilla.

## Fase 1
A: reglas de disponibilidad/solapamiento; casos de uso de reserva/tarifas/anticipo/saldo; localStorage y backup validado.
B: administración de canchas; grilla interactiva y flujo con aceptación de normas; agenda/panel y reportes básicos.

## Fase 2
A: motor de turnos fijos, excepciones, bloqueos y pruebas de recurrencia.
B: calendario semanal, UI de bloqueos/turnos y filtros.

## Fase 3
A: agregaciones, integridad de importación y regresión.
B: dashboard, accesibilidad, responsive y UX.

## Tres commits mínimos por persona
| Hito | Integrante A | Integrante B |
|---|---|---|
| 1 | `feat: define esquema y validaciones` | `feat: crea shell y navegación responsive` |
| 2 | `feat: implementa disponibilidad y solapamientos` | `feat: implementa grilla horaria` |
| 3 | `feat: agrega persistencia y backup JSON` | `feat: implementa flujo de reserva y panel` |

Mensajes ilustrativos, no commits a fabricar. Cada integrante configura su identidad Git y realiza al menos tres commits propios, significativos y verificables. No commits vacíos ni autoría falsa.

## Flujo
Issue asignada → rama `feature/<iniciales>-<tema>` (desde GitHub Desktop) → commits propios → Push y PR → revisión del compañero → pruebas → merge → Pull en `main` → actualizar `REGISTRO_TRABAJO.md`.

## Acuerdos para trabajar rápido sin conflictos
- En Fase 0, acordar primero el contrato de `data/datos.json` para que A (lógica/persistencia) y B (UI/CSS) trabajen en paralelo sobre carpetas distintas.
- Servir localmente con VS Code *Live Server* (evitar abrir `index.html` con `file://`) y ejecutar pruebas unitarias con `node --test`.

Evidencias: Issues, PR, commits individuales, comentarios de revisión, capturas y registro de trabajo. Nunca inventar fechas, autores o hashes.
