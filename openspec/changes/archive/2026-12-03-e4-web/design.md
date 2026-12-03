# Diseño del change e4-web

## Pantallas
- Ruta `/panel` (sin librería), nueva pestaña "Panel" en `App` (Estaciones y Vehículos dejan de ser la actual en ella). Una sola pantalla `PaginaPanel` con `PanelFlota` y `ColaOperario`, para GESTOR y OPERARIO; los paneles globales de E2 siguen encima.
- Carga: `GET /api/panel` (`{ disponibilidad, vehiculosDisponibles, vehiculosOperativos, viajesHoy, ingresosHoy, incidenciasAbiertas: { total, grave, leve }, top3: [{ estacionId, nombre, salidas }] }`, e4-panel) y `GET /api/incidencias` (sin `estado`, e4-cola) en paralelo con `X-Usuario`. Mientras alguna esté pendiente: `section` con `aria-busy` y "Cargando el panel de flota". Sin refresco automático: se consulta al entrar.
- Rol: la web no lo conoce. Un 409 `ROL_NO_AUTORIZADO` omite esa sección; si son los dos, un único aviso `role="status"` "<message> (ROL_NO_AUTORIZADO)" (estilo §7.8, D-080). Otro error en una sección: "No hemos podido cargar los datos. Inténtalo de nuevo."
- `PanelFlota`: `section` con h2 "Panel de flota" y "hoy dd/mm" de `GET /api/salud`. Cada indicador es un `role="group"` con `aria-label` (Disponibilidad, Viajes hoy, Ingresos, Incidencias) y dos textos: etiqueta y valor ("98,7 %", "0,00 €", "1 (1 grave)"; espacio normal). `top3` en `ol` "Top salidas (7 d)" con `li` "<nombre>" y "N salidas"; vacío: "Todavía no hay salidas en los últimos 7 días".
- `ColaOperario`: `section` con h2 "Cola del operario" y un `li` por incidencia no `RESUELTA`, en el orden de la API (sin reordenar): píldora "GRAVE" (`--rojo`) o "LEVE" (`--ambar`) con su palabra, `<strong>` con el id del vehículo, tipo en palabra (Frenos, Pinchazo, Batería, Luces, Cadena, Otro), descripción entre comillas rectas, estado tal cual y botón "Tomar" solo si ABIERTA (deshabilitado mientras vuela). Vacía: "No hay incidencias pendientes. Cuando alguien reporte una, saldrá aquí."
- Tomar: `PATCH /api/incidencias/<id>` con `{ estado: "EN_REPARACION" }`; con 200 reconsulta la cola; con error, aviso "<message> (<code>)" y reconsulta. Solo `tokens.css`, `.vidrio`, foco §9 y `prefers-reduced-motion`; sin `FilaDocks` (no hay andén).
- Formato en `formato.ts`: `porcentaje1(n)` ("100,0 %"), `euros(cent)` ("0,00 €"), `diaMes(ms)` en Europe/Madrid.

## Orden de validación
- La web no valida: pinta `code` y `message`. 422 antes que 404 (D-013) y rol antes que todo (D-042, D-048) los decide la API.

## Parámetros
- Ninguno de `negocio.ts`. El resto sale de la API.

## Decisiones
- D-001, D-013, D-015, D-042, D-043, D-045, D-048, D-066, D-080, D-097. Elección del arquitecto: ruta `/panel` única, rol por el 409 de la API, RESUELTA ocultas en la web (D-043 las manda en la lista sin filtro).

## Arnés de test
- `apps/web/test/aceptacion/e4-web.test.tsx` (Vitest, jsdom) con `vi.stubGlobal("fetch", ...)` con estado, como e2-web: responde `/api/salud`, `/api/estaciones`, `/api/prestamos/actual` (null), `/api/panel`, `GET /api/incidencias`, `PATCH /api/incidencias/:id` y el POST de desbloquear. Copia el rol de la API: `/api/panel` da 409 `ROL_NO_AUTORIZADO` salvo con `X-Usuario: u5` e `/api/incidencias` salvo con u4. Se comprueba `X-Usuario`, el método y el cuerpo.
- Usuario: `localStorage["usuario"]` antes de `render(<App />)` (u1, u4, u5; ya lo lee `api.ts`) y se limpia en `afterEach`. Ruta: `history.pushState({}, "", "/panel")`. Hora: la da `/api/salud`; sin temporizadores simulados. El stub devuelve la cola ya ordenada (GRAVE primero), como la API. Se usa `within(screen.getByText("B-060").closest("li"))` por fila. No hace falta ampliar el arnés de la API.

## Fuera de alcance
- Botón "Resolver" y R11, refresco periódico, filtros de la cola, gráficas, KPI de tareas de CR2 (W11), selector de usuario (E3) y cualquier cambio en la API.
