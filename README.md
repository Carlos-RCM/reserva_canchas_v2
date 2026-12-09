# Sistema Web de Reserva de Canchas — El Alto

Frontend para administrar predios deportivos, consultar disponibilidad, registrar reservas puntuales y turnos fijos, controlar anticipos/saldos y generar reportes.

**Stack:** HTML5 semántico, CSS3 responsive, JavaScript ES6+ modular, `data/datos.json`, `localStorage`, importación/exportación JSON.

**Fuera del alcance:** backend, base de datos remota, concurrencia multiusuario en red, pasarelas de pago, facturación fiscal y notificaciones externas.

Lee `GEMINI.md`, `.agent/rules/proyecto.md`, `docs/` (especialmente `docs/GITHUB_Y_COLABORACION.md` para el flujo con GitHub Desktop) y ejecuta `PROMPT_ANTIGRAVITY.md` en Antigravity. El documento rector es `Sistema Web de Reserva de Canchas Deportivas_final.pdf`. Inicialmente implementar solo Fase 0.

**Ejecución local:** Abrir la carpeta en VS Code y servir con *Live Server* (o cualquier servidor HTTP estático, ya que `ES Modules` y `fetch('data/datos.json')` no funcionan abriendo `index.html` con `file://`). Las pruebas unitarias de dominio/aplicación se ejecutan con Node.js (`node --test`).

**Limitación:** localStorage solo persiste en el navegador/perfil local; no sincroniza dispositivos ni garantiza exclusión mutua entre usuarios.
