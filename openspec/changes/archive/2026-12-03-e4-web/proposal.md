# Propuesta: e4-web

## Por qué
E4 ya tiene API para reportar incidencias, ordenar y cambiar de estado la cola del operario (e4-cola) y el panel de flota (e4-panel), pero el gestor y el operario solo pueden verlos llamando a la API a mano. Por D-015, la épica con wireframe cierra con su change `-web` en la última ola.

## Qué cambia
- Capacidad `web`: pantalla `/panel` con la sección `Panel de flota` (disponibilidad, viajes hoy, ingresos, incidencias, top de salidas) y la sección `Cola del operario` con el botón `Tomar`, y pestaña "Panel" en la barra.
- Cliente de la API con `pedirPanel`, `pedirIncidencias` y `tomarIncidencia`; formatos de porcentaje, euros y día en `formato.ts`.
- El rol se deduce de la API: un 409 `ROL_NO_AUTORIZADO` oculta la sección, y con los dos se muestra el aviso con el `code` entre paréntesis (D-080).

## Historias y reglas
- US-79 (E4-PANEL, E4-R8, E4-R9, E4-R10): 5 escenarios en 4 requisitos.
- Decisiones: D-001, D-013, D-015, D-042, D-043, D-045, D-048, D-066, D-080, D-097.

## Impacto
- Depende de e4-cola (`GET /api/incidencias`, `PATCH /api/incidencias/:id`, ya construido) y de e4-panel (`GET /api/panel`, spec sellada en su rama, sin fusionar en main). Los tests usan un `fetch` simulado, así que no esperan a la API. e4-efectos no hace falta: Tomar no toca el vehículo.
- Sin cambios en la API ni en la capacidad `incidencias`. Reutiliza `ProveedorSesion` (hora de la API) y los paneles globales de e2-web.
- La spec de `web` crece junto a las de e1-web y e2-web (requisitos con etiquetas distintas, sin solaparse).
