# Diseño del change e2-web

## Pantallas
- Rutas sin librería: `/vehiculos/:id` ficha (nueva; `/vehiculos` sigue siendo la búsqueda y la pestaña Vehículos queda actual en ambas). `TarjetaVehiculo` gana el enlace "Ver ficha de <id>", fuera del elemento que da nombre a la `li`.
- `App` carga una vez `GET /api/salud` (`ahora`, hora de la API, nunca la del dispositivo, docs/diseno.md §0), guarda el desfase con `Date.now()` y redibuja con `setInterval` de 1 s. Cada 10 s (`REFRESCO_MS`, constante de la web) reconsulta `GET /api/prestamos/actual`. Cuenta atrás `mm:ss` = ⌈(expiraEn - ahora)/1 s⌉ con mínimo 0; cronómetro `hh:mm:ss` = ⌊(ahora - inicio)/1 s⌋; `tabular-nums`.
- Paneles globales en `App`, encima de `main` en toda ruta salvo `/estilo`: `section` "Tu reserva" (h2 "<id> es tuya", cuenta atrás, botón Desbloquear; estilo §7.5) y `section` con h2 "Tu préstamo <codigo>" (línea "<id> · desde <estación>", cronómetro, `select` "Devolver en", botón Devolver). Estaciones por id desde `GET /api/estaciones` (nombre y opciones; solo activas, incluida la llena).
- Selector: primera `option` vacía "Elige una estación" (`value=""`, elegida al inicio) y una `option` por estación (`value`=id, texto=nombre). Devolver: `disabled` con valor vacío; envía `POST /api/prestamos/:prestamoId/devolver` con `{ estacionId }`. Con 200 quita el panel y muestra `role="status"` "Has devuelto <id> en <estación>. Has usado N minutos." ("1 minuto" con 1).
- `FichaVehiculo` en `/vehiculos/:id`, `section` "Ficha de <id>": cabecera "<id> · Bici|Patinete · <estación> · batería N %" (sin estación en EN_USO, sin batería en bici), "● <ESTADO>" tal cual la API, botones "Reservar <reservaMin> min" y "Desbloquear". Con 201 reconsulta vehículo y actual; con 409 muestra el aviso y reconsulta el vehículo. Carga con `aria-busy` y "Cargando vehículo"; 404: "Ese vehículo no existe. Elige otro de la búsqueda." con enlace "Ver vehículos"; otro error: "No hemos podido cargar los datos. Inténtalo de nuevo."
- Avisos `role="status"` (estilo §7.8, círculo `--rojo`): `<message de la API> (<code>)`; local: "Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)" y "Tu reserva ha caducado (RESERVA_CADUCADA)" (D-080). El de caducada es estado local de la ficha: salta con `ahora >= expiraEn` o si una reconsulta quita una reserva que se mostraba, y se limpia al reservar o desbloquear con éxito. Solo tokens de `tokens.css`, `.vidrio`, foco §9, `prefers-reduced-motion`.
- API añadida (D-079), solo lectura, ambas con `X-Usuario` (si falta, 422 `PARAMETRO_INVALIDO`): `GET /api/vehiculos/:id` (id `/^[BP]-\d{3}$/`, si no 422; inexistente 404 `NO_ENCONTRADO`) devuelve `{ id, tipo, estacionId, estado, bateria, reservable, bateriaBaja, reservadoPor, reservaMin }` (`estacionId` null en EN_USO; `reservadoPor` = usuario de la reserva ACTIVA o null; `reservaMin` de negocio.ts). `GET /api/prestamos/actual` devuelve 200 con `null`, `{ tipo: "RESERVA", reserva: { id, vehiculoId, creadaEn, expiraEn } }` (reserva ACTIVA, vencida o no hasta el mantenimiento) o `{ tipo: "PRESTAMO", prestamo: { id, codigo, vehiculoId, estacionOrigenId, inicio } }`.

## Orden de validación
- Botones de la ficha, la primera que aplica: 1) préstamo en curso o reserva vigente de otro vehículo: ambos deshabilitados; con reserva vigente de este vehículo, solo Desbloquear; 2) estado distinto de DISPONIBLE: ambos deshabilitados; 3) `bateriaBaja` en DISPONIBLE: aviso y ambos deshabilitados; 4) ambos habilitados. Con su reserva caducada (`ahora >= expiraEn`), Reservar queda habilitado (D-029) y Desbloquear sigue la regla 2 (D-023).
- API: 422 antes que 404 (D-013). La web pinta el `code` y el `message`, no reordena.

## Parámetros
- `reservaMin` (en la respuesta de `GET /api/vehiculos/:id`) y `bateriaMinimaPct` (solo vía `bateriaBaja`). El resto sale de la API; `excesoMin` no se usa en la web.

## Decisiones
- D-001, D-003, D-005, D-013, D-015, D-020 a D-029, D-073, D-074, D-075, D-078, D-079, D-080.

## Arnés de test
- `apps/web/test/aceptacion/e2-web.test.tsx` (Vitest, jsdom) con `vi.stubGlobal("fetch", ...)` con estado: responde por URL y método a `/api/salud`, `/api/vehiculos/:id`, `/api/prestamos/actual`, `/api/estaciones`, los POST de reservar, desbloquear, devolver y mantenimiento, y actualiza sus datos tras cada POST. Se comprueba `X-Usuario`.
- Usuario: tarea 1.3, `localStorage["usuario"]` (por defecto u1) lo lee `api.ts`; los tests de u2 lo fijan antes de `render(<App />)`. Hora: `vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] })`, `/api/salud` da `ahora` y `vi.advanceTimersByTime` dentro de `act` mueve el reloj (09:19:59 a 09:20:00). Sin `X-Reloj`. Ruta: `history.pushState`; paneles en `/estaciones`, ficha en `/vehiculos/<id>`. Se usa `within` sobre las `section` por nombre.

## Fuera de alcance
- Elevar el vehículo y la onda ámbar al reservar, y el aviso de éxito (§7.7), la ficha lateral del andén, el selector de usuario (E3), bono, cancelar reserva y botón de mantenimiento. Las dos rutas de D-079 no tienen escenario de historia.
