# GitHub y colaboración

Un repositorio compartido; `main` estable; desarrollo por ramas. Si está disponible, proteger main y exigir PR.

## Método recomendado para el equipo: GitHub Desktop (flujo visual)
Para evitar errores de consola, ambos integrantes trabajan con **GitHub Desktop** (cada uno autenticado con su propia cuenta GitHub y su propio `user.name` / `user.email`):
1. Actualizar `main` antes de iniciar una tarea (**Fetch origin** / **Pull origin**).
2. Crear rama propia desde `main` (**Current Branch → New Branch**): `feature/a-tema`, `fix/a-tema`, `docs/a-tema` y equivalentes para B (`feature/b-tema`, etc.).
3. Realizar cambios en sus archivos asignados, escribir el mensaje del commit y pulsar **Commit to <rama>**.
4. Pulsar **Push origin** y luego **Create Pull Request** (se abre en el navegador con la plantilla de PR).
5. El compañero revisa el PR en GitHub, aprueba y realiza el merge a `main`.

## Propiedad de archivos para evitar conflictos
- **Integrante A:** `data/`, `src/domain/`, `src/application/`, `src/infrastructure/`, `tests/`.
- **Integrante B:** `index.html`, `css/`, `src/presentation/`.
- **Coordinado (uno a la vez):** `src/main.js` y `docs/`.

Convención: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`. Commits pequeños y descriptivos.

Cada integrante debe realizar al menos tres commits propios, reales y verificables. No usar cuenta del compañero, cambiar autoría ni crear commits artificiales. Cada PR debe referenciar Issue, explicar objetivo/cambios, indicar pruebas, adjuntar capturas cuando cambie UI y declarar limitaciones. El compañero revisa.

Actualizar `docs/REGISTRO_TRABAJO.md` después de cada PR mergeado con datos reales de GitHub.
