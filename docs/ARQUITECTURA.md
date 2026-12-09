# Arquitectura propuesta

SPA frontend modular con HTML semántico, CSS nativo y JavaScript ES Modules. La referencia ilustrativa del PDF (`storage.js`, `reservas.js`, `reportes.js`) se organiza formalmente mediante separación en 4 capas con flujo de dependencias unidireccional: `presentation` → `application` → `domain` ← `infrastructure`.

## Capas
- `domain`: cancha, modalidad, reglas, disponibilidad, reserva, recurrencia, tarifas, pagos y reportes.
- `application`: casos de uso.
- `infrastructure`: carga JSON, repositorios localStorage, reloj y backup.
- `presentation`: navegación, vistas, grilla, formularios y paneles.
- `src/main.js`: composición de dependencias.

Dominio puro, sin DOM ni APIs del navegador. La presentación no implementa reglas críticas. Usar un store observable ligero (`subscribe` / `dispatch`) en `application` o `presentation` para refrescar grilla, saldos y reportes ante cambios de estado sin acoplar reglas al DOM.

## Estructura sugerida
```text
index.html
data/datos.json
css/{tokens.css,base.css,layout.css,components/}
src/
  main.js
  domain/{court,availability,reservation,recurring-booking,pricing,payment,reports}.js
  application/{courts,reservations,recurring,payments,reports}/
  infrastructure/{repositories,storage,backup}/
  presentation/{router.js,components/,views/}
tests/{domain,application,infrastructure}/
docs/
```

Crear módulos cuando se implementen, no carpetas vacías sin propósito.

## Persistencia
`data/datos.json` es semilla; localStorage conserva cambios locales. Usar clave/versionado de esquema (`schemaVersion`). Validar al cargar. Exportar snapshot JSON. Importar mediante parseo, validación atómica en memoria (esquema, IDs únicos, referencias y conflictos), vista previa y confirmación antes de reemplazar. Escuchar el evento nativo `storage` para refrescar otras pestañas del mismo navegador (sin implicar sincronización entre dispositivos).

## Fechas/dinero
Fecha ISO `YYYY-MM-DD`, hora `HH:mm`, zona `America/La_Paz`, moneda BOB/Bs. En `domain`, representar horas como minutos enteros desde medianoche (`0`–`1440`) para evitar desfases UTC al comparar intervalos `[inicio, fin)`. Representar importes en centavos enteros (`*Minor`, ej. `12000` = Bs 120.00) con regla explícita de redondeo.

## Seguridad
Datos ficticios. No guardar credenciales ni datos bancarios. QR/transferencia se registran manualmente, no se verifican. Modo admin local no equivale a autenticación. Renderizar datos ingresados por usuarios con `textContent` o escape estricto (evitar `innerHTML` con entrada no confiable).
