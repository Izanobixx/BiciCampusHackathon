# Diseño del change cr1-devolucion-libre

## Endpoints
- GET /api/zonas (cualquier rol): 200 `{ total, zonas: [{ id, nombre, tipo }] }` por id. POST /api/zonas: zod `{ nombre: string no vacío tras trim, tipo: "LIBRE" | "PROHIBIDA" }`; 201 `{ zona }`; id `Z-nn` = siguiente al mayor existente.
- POST /api/prestamos/:id/devolver (amplía e2-devolver): zod `{ zonaId? /^Z-\d{2}$/, estacionId? }`, exactamente uno (ni ninguno ni ambos: 422). El 200 añade `zonaId` en `prestamo` y en `vehiculo` (null en estación). Con `zonaId`: préstamo FINALIZADO con `destino_id` null y `zona_id`; vehículo `FUERA_DE_ESTACION`, `estacion_id` null, `zona_id`; mismo `minutos`, batería y `excedido` que en estación. Con `estacionId`: sin cambios.
- POST /api/vehiculos/:id/recoger: zod `{ estacionId: /^ST-\d{2}$/ }`; 200 `{ vehiculo: { id, estado: "DISPONIBLE", estacionId, zonaId: null, bateria } }`. Sin horario.
- GET /api/vehiculos: añade el filtro `estado` (enum DISPONIBLE, RESERVADO, AVERIADO, FUERA_DE_ESTACION, exacto) y `zonaId` en cada vehículo. Lista los de estación activa y los FUERA_DE_ESTACION; un AVERIADO sin estación solo con `estado=AVERIADO` (D-067); nunca EN_USO.
- `errors.ts`: añadir 409 `ZONA_PROHIBIDA`, `DEVOLUCION_LIBRE_NO_PERMITIDA`, `DEVOLUCION_LIBRE_BLOQUEADA`.
- Datos: tabla `zonas (id, nombre, tipo)`, columnas `vehiculos.zona_id` y `prestamos.zona_id`; semilla Z-01 Explanada del Ágora LIBRE, Z-02 Paseo peatonal del Rectorado PROHIBIDA, Z-03 Aparcamiento ETSID LIBRE. Una devolución libre hecha = préstamo FINALIZADO con `zona_id`. Un rechazo no escribe nada (D-062).

## Orden de validación
- Devolver: 1) 422 de `:id`, X-Usuario, X-Reloj. 2) 409 `NO_ES_TITULAR` si el préstamo existe y es de otro (gana al cuerpo, D-056). 3) 422 cuerpo (ninguno o ambos). 4) 404 préstamo inexistente o FINALIZADO. Con `zonaId`: 5) bici: `DEVOLUCION_LIBRE_NO_PERMITIDA` (gana a todo lo siguiente) 6) 404 zona inexistente 7) `ZONA_PROHIBIDA` 8) `DEVOLUCION_LIBRE_BLOQUEADA`. Con `estacionId`: `ESTACION_NO_OPERATIVA`, `ESTACION_LLENA` (E2-R8, E2-R9).
- Recoger: 1) 422 de X-Usuario. 2) `ROL_NO_AUTORIZADO` (solo OPERARIO). 3) 422 `estacionId` ausente o mal formado. 4) 404 vehículo, 404 estación (supuesto: los 404 antes que los 409, sin escenario). 5) `VEHICULO_NO_DISPONIBLE`. 6) `ESTACION_NO_OPERATIVA`. 7) `ESTACION_LLENA`.
- Reservar y desbloquear: `VEHICULO_NO_DISPONIBLE` ya va antes que `BATERIA_INSUFICIENTE`; FUERA_DE_ESTACION entra en "no disponible".
- Ventana: cuentan las devoluciones libres del usuario con `fin > now - ventana` (ms exactos, 168 h); `fin` exacto no cuenta. Bloqueado si cuentan `devolucionesLibresMax` o más.

## Parámetros
- De `negocio.ts` ya existentes: bateriaMinimaPct, descargaMinPorPunto, excesoMin, patineteDesbloqueoCent, patineteMinCent.
- Faltan y los añade el programador: recargoLibreCent [CR1-C5], devolucionesLibresMax [CR1-C6], ventanaDevolucionesLibresDias [CR1-C6]. `recargoCent` de una devolución libre suma recargoLibreCent (US-35 CA13, D-053).

## Decisiones
- D-001, D-007 y D-009 (sustituidas por D-051), D-013, D-034, D-051, D-052, D-053 (solo la suma simple), D-054, D-055, D-056, D-057, D-058, D-059, D-060, D-062, D-064, D-067, D-074.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` (`{ app, db }`), X-Reloj en +01:00 y X-Usuario. Hay que ampliar el esquema y `sembrar` (tareas 1.1 y 1.2): `zonas` y `zona_id`; sin eso los tests no pueden escribir zonas ni préstamos libres.
- Partida de devolver: como e2-devolver (INSERT en `prestamos` + `vehiculos.estado='EN_USO', estacion_id=NULL`). FUERA_DE_ESTACION: `UPDATE vehiculos SET estado='FUERA_DE_ESTACION', estacion_id=NULL, zona_id='Z-01'`; AVERIADO sin estación igual con `estado='AVERIADO'`; "tras resolver GRAVE" se parte ya de FUERA_DE_ESTACION.
- Devoluciones libres previas de u2: INSERT en `prestamos` FINALIZADO con `zona_id`, `destino_id` NULL y `fin` de cada escenario. Los rechazos previos ("rechazada a las 09:50", "2 intentos rechazados") se hacen por HTTP o no se hacen: no dejan rastro, así que no se insertan.
- ST-07 llena, ST-09 con 8 de 8 (`UPDATE estaciones SET capacidad`), ST-02 con 3 docks libres: por SQL sobre `vehiculos.estacion_id` y `estaciones.capacidad`. Zona nueva (Z-04, Z-05): por la API. `Z-99` y `ST-99` no existen.
- Los escenarios MODIFIED repiten los ya existentes de E1 y E2 (para no perder texto al archivar): solo son nuevos los de las historias CR1; los tests existentes con la misma etiqueta siguen valiendo.

## Fuera de alcance
- Bono, tope diario, excedido y GRAVE sobre el recargo libre, y la rama AVERIADO con `zonaId` al devolver (D-061): change cr1-recargo-libre y e4-efectos. Casos B-99, B-100 y B-105 (incidencias y CSV): sin historia en el plan (ver dependencias.md).
- Pantallas de zonas (D-063) y recarga de batería (D-064).
