## 1. API de lectura (D-079)
- [x] 1.1 `GET /api/vehiculos/:id` en `apps/api/src/routes/vehiculos.ts`: id con zod, 422 y 404, y `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja, reservadoPor, reservaMin }` con `conMarcas` y `negocio.reservaMin`
- [x] 1.2 `GET /api/prestamos/actual` en `apps/api/src/routes/prestamos.ts` (antes de las rutas con `:id`): 200 con `null`, `RESERVA` (ACTIVA aunque esté vencida) o `PRESTAMO`, con consultas en `prestamos-repo.ts`; 422 sin `X-Usuario`
- [x] 1.3 Test de humo de las dos rutas con `nuevaApp()` y SQL, en `apps/api/test/unit/` (no tienen escenario de historia)

## 2. Cliente y tiempo
- [x] 2.1 `src/api.ts`: `ErrorApi` con `message`; `X-Usuario` desde `localStorage["usuario"]` (por defecto `u1`); `pedirVehiculo`, `pedirActual`, `pedirAhora`, `reservar`, `desbloquear` y `devolver` (POST con `Content-Type: application/json` y `{ estacionId }`)
- [x] 2.2 Funciones puras de formato `cuentaAtras(expiraEn, ahora)` (`mm:ss`, mínimo 00:00) y `cronometro(inicio, ahora)` (`hh:mm:ss`) con su test unitario en `apps/web/test/unit/`
- [x] 2.3 Contexto de usuario en `App`: reloj de la API (`/api/salud` y desfase con `Date.now()`), `setInterval` de 1 s, reconsulta de `actual` cada 10 s, tras cada acción y al volver a una ruta; estado local del aviso `RESERVA_CADUCADA`

## 3. Pantallas
- [x] 3.1 Ruta `/vehiculos/:id` en `App.tsx` (pestaña Vehículos actual) y enlace "Ver ficha de <id>" en `TarjetaVehiculo`
- [x] 3.2 `FichaVehiculo`: cabecera, estado `● <ESTADO>`, botones con la regla de habilitación del diseño, acciones reservar y desbloquear, aviso de batería y avisos de la API con `(code)`; carga y errores
- [x] 3.3 `PanelReserva` global: "<id> es tuya", cuenta atrás, botón Desbloquear; al llegar a 00:00 desaparece y activa el aviso "Tu reserva ha caducado (RESERVA_CADUCADA)" sin llamar a la API
- [x] 3.4 `PanelPrestamo` global: "Tu préstamo <codigo>", "<id> · desde <estación>", cronómetro sin cambio de aspecto, selector "Devolver en" con las estaciones de `GET /api/estaciones`, botón Devolver (deshabilitado sin estación), aviso de la API y resumen tras el 200
- [x] 3.5 Estilo con tokens: tarjeta de reserva §7.5 (entrada con `--muelle`), aviso de error §7.8, botón principal §7.4, foco §9 y `prefers-reduced-motion`

## 4. Revisión visual
- [x] 4.1 `node scripts/capturas.mjs e2-web /estaciones /vehiculos/P-004 /vehiculos/P-018` y comparar con la maqueta (docs/diseno.md §12); `grep` de colores sueltos fuera de `tokens.css` vacío

## 5. Pendientes de e1-web
- [x] 5.1 `TarjetaVehiculo`: mostrar "Batería baja" siempre que `bateriaBaja` sea true, en cualquier estado (D-013), y no solo con el vehículo DISPONIBLE; la píldora de estado sigue visible
- [x] 5.2 `FilaDocks.css`: por debajo de 1000 px el andén (también el de dos filas) se escala para caber en su panel sin desbordar en móvil (docs/diseno.md §6); comprobar a 390x844 con `scripts/capturas.mjs`
