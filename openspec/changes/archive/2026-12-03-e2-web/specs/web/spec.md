## ADDED Requirements

### Requirement: [E2-R2] Botones de la ficha según el vehículo y el usuario
La web MUST mostrar en `/vehiculos/:id` la cabecera `<id> · <Bici|Patinete> · <estación> · batería N %`, el estado `● <ESTADO>` y los botones `Reservar <reservaMin> min` y `Desbloquear`. Con el vehículo DISPONIBLE y el usuario sin reserva ni préstamo MUST habilitar los dos (D-023); con su reserva vigente, solo `Desbloquear`; en cualquier otro caso MUST deshabilitar los dos y MUST NOT enviar nada al pulsarlos.

#### Scenario: [US-137] CA1 [E2-R2] u1 ve la ficha de P-004 DISPONIBLE con los dos botones habilitados
- **WHEN** u1 abre `/vehiculos/P-004`, la API devuelve P-004 DISPONIBLE, batería 88, en ST-01 Ágora con reservable=true y reservaMin=10, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra 'P-004 · Patinete · Ágora · batería 88 %', el estado '● DISPONIBLE', el botón 'Reservar 10 min' habilitado y el botón 'Desbloquear' habilitado

#### Scenario: [US-137] CA2 [E2-R2] u2 ve la ficha de B-060 AVERIADO con los dos botones deshabilitados
- **WHEN** u2 (X-Usuario u2) abre `/vehiculos/B-060`, la API devuelve B-060 AVERIADO, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra el estado '● AVERIADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y no aparece el panel 'Tu préstamo'

#### Scenario: [US-137] CA3 [E2-R2] u2 ve la ficha de P-003 RESERVADO por u1 con los dos botones deshabilitados
- **WHEN** u2 abre `/vehiculos/P-003`, la API devuelve P-003 RESERVADO con reservadoPor=u1, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:10
- **THEN** la ficha muestra el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y no aparece el panel 'Tu préstamo'

#### Scenario: [US-137] CA4 [E2-R2] u1 ve la ficha de P-003 reservado por él con solo Desbloquear habilitado
- **WHEN** u1 abre `/vehiculos/P-003`, la API devuelve P-003 RESERVADO con reservadoPor=u1, `GET /api/prestamos/actual` devuelve su reserva de P-003 con expiraEn 09:20 y `GET /api/salud` da ahora 09:15 (reservaMin=10)
- **THEN** la ficha muestra el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' habilitado

#### Scenario: [US-137] CA5 [E2-R2] u2 ve la ficha de B-001 EN_USO con los dos botones deshabilitados
- **WHEN** u2 abre `/vehiculos/B-001`, la API devuelve B-001 EN_USO sin estación, `GET /api/prestamos/actual` devuelve null y `GET /api/salud` da ahora 09:50
- **THEN** la ficha muestra el estado '● EN_USO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-137] CA6 [E2-R2] u1 con préstamo en curso ve la ficha de B-002 con los dos botones deshabilitados
- **WHEN** u1 abre `/vehiculos/B-002`, la API devuelve B-002 DISPONIBLE, `GET /api/prestamos/actual` devuelve el préstamo EN_CURSO de B-001 y `GET /api/salud` da ahora 09:50
- **THEN** la ficha muestra el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-137] CA7 [E2-R2] u1 con reserva activa ve la ficha de P-003 con los dos botones deshabilitados
- **WHEN** u1 abre `/vehiculos/P-003`, la API devuelve P-003 DISPONIBLE, `GET /api/prestamos/actual` devuelve su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` da ahora 09:15 (reservaMin=10)
- **THEN** la ficha muestra el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

### Requirement: [E2-R2] Desbloquear y reservar desde la ficha con el aviso de la API
Al pulsar `Desbloquear` la web MUST enviar `POST /api/vehiculos/:id/desbloquear` y, con 201, mostrar el panel `Tu préstamo <codigo>` con `<vehiculo> · desde <estación>`, el selector `Devolver en` y el botón `Devolver`. Al pulsar `Reservar <reservaMin> min` MUST enviar `POST /api/vehiculos/:id/reservar`. Con un 409 MUST mostrar un aviso `role="status"` con el `message` de la API y el `code` entre paréntesis (D-024, D-080) y reconsultar el vehículo.

#### Scenario: [US-138] CA1 [E2-R2] u1 desbloquea B-001 desde la ficha y aparece Tu préstamo
- **WHEN** u1 abre `/vehiculos/B-001` con B-001 DISPONIBLE en ST-01 Ágora, sin reserva ni préstamo y ahora 09:10, pulsa 'Desbloquear' y la API responde 201 con prestamo.estado=EN_CURSO y prestamo.codigo=BC-0001
- **THEN** aparece el panel 'Tu préstamo BC-0001' con 'B-001 · desde Ágora', la ficha muestra el estado '● EN_USO' y se ven el selector 'Devolver en' y el botón 'Devolver'

#### Scenario: [US-138] CA2 [E2-R2] u2 ve el aviso VEHICULO_NO_DISPONIBLE al reservar P-003 que u1 acaba de reservar
- **WHEN** u2 tiene abierta `/vehiculos/P-003` con P-003 DISPONIBLE, pulsa 'Reservar 10 min' y la API responde 409 con code `VEHICULO_NO_DISPONIBLE` porque u1 acaba de reservarlo (reservaMin=10)
- **THEN** se ve un aviso `role="status"` con el message de la API seguido de ' (VEHICULO_NO_DISPONIBLE)' y la ficha muestra el estado '● RESERVADO'

### Requirement: [E2-R5] Aviso de batería insuficiente y botones deshabilitados en la ficha
La web MUST mostrar en la ficha de un patinete DISPONIBLE con `bateriaBaja` true el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)' y MUST deshabilitar `Reservar` y `Desbloquear` mientras se vea (D-022). La web MUST NOT mostrar el aviso con `bateriaBaja` false: un patinete con batería igual a `bateriaMinimaPct` (20) MUST poder reservarse y desbloquearse. El aviso lo da la marca `bateriaBaja` de la API, sin recalcular el umbral.

#### Scenario: [US-139] CA1 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-018 con batería 19
- **WHEN** u1 abre `/vehiculos/P-018`, la API devuelve P-018 DISPONIBLE, batería 19, en ST-07 CPI con bateriaBaja=true y reservable=false, y `GET /api/prestamos/actual` devuelve null
- **THEN** se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado

#### Scenario: [US-139] CA2 [E2-R5] u1 pulsa Reservar 10 min deshabilitado en P-018 y no se envía nada
- **WHEN** u1 abre `/vehiculos/P-018` con P-018 DISPONIBLE, batería 19, y pulsa el botón 'Reservar 10 min' deshabilitado
- **THEN** no se envía ninguna petición POST, la ficha sigue mostrando '● DISPONIBLE', no aparece cuenta atrás de reserva y el aviso BATERIA_INSUFICIENTE sigue visible

#### Scenario: [US-139] CA3 [E2-R5] u1 pulsa Desbloquear deshabilitado en P-018 y no se envía nada
- **WHEN** u1 abre `/vehiculos/P-018` con P-018 DISPONIBLE, batería 19, y pulsa el botón 'Desbloquear' deshabilitado
- **THEN** no se envía ninguna petición POST, la ficha sigue mostrando '● DISPONIBLE', no aparece el panel 'Tu préstamo' y el aviso BATERIA_INSUFICIENTE sigue visible

#### Scenario: [US-139] CA4 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-019 con batería 10
- **WHEN** u1 abre `/vehiculos/P-019`, la API devuelve P-019 DISPONIBLE, batería 10, con bateriaBaja=true, y `GET /api/prestamos/actual` devuelve null
- **THEN** se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y la ficha sigue mostrando '● DISPONIBLE'

#### Scenario: [US-139] CA5 [E2-R5] u1 no ve aviso de batería al abrir la ficha de P-004 con batería 88
- **WHEN** u1 abre `/vehiculos/P-004`, la API devuelve P-004 DISPONIBLE, batería 88, con bateriaBaja=false, y `GET /api/prestamos/actual` devuelve null
- **THEN** no se muestra el aviso BATERIA_INSUFICIENTE, el botón 'Reservar 10 min' está habilitado y el botón 'Desbloquear' está habilitado

#### Scenario: [US-138] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 desde la ficha
- **WHEN** u1 abre `/vehiculos/P-017` con P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva, bateriaBaja=false, pulsa 'Desbloquear' y la API responde 201 con prestamo.codigo=BC-0001
- **THEN** los botones 'Reservar 10 min' y 'Desbloquear' estaban habilitados antes de pulsar, aparece el panel 'Tu préstamo BC-0001', la ficha muestra '● EN_USO' y no se muestra el aviso BATERIA_INSUFICIENTE

#### Scenario: [US-138] CA4 [E2-R5] u1 reserva P-017 con batería 20 desde la ficha
- **WHEN** u1 abre `/vehiculos/P-017` con P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva, ahora 09:10, pulsa 'Reservar 10 min' y la API responde 201 con reserva.expiraEn 09:20 (reservaMin=10)
- **THEN** la ficha muestra '● RESERVADO', el panel de la reserva muestra la cuenta atrás 10:00 y no se muestra el aviso BATERIA_INSUFICIENTE

### Requirement: [E2-R6] Cuenta atrás de la reserva activa en pantalla
La web MUST mostrar, mientras haya una reserva con `ahora < expiraEn`, el panel `Tu reserva` con la cuenta atrás `mm:ss` calculada desde `expiraEn` con la hora de la API (`GET /api/salud`, D-020) y el botón `Desbloquear` habilitado; tras reservar, desde `reservaMin` minutos (`10:00`). Pulsar `Desbloquear` en el panel MUST enviar `POST /api/vehiculos/:id/desbloquear` y, con 201, sustituir el panel por `Tu préstamo <codigo>`.

#### Scenario: [US-140] CA1 [E2-R6] u1 reserva P-002 desde la ficha y ve la cuenta atrás 10:00
- **WHEN** u1 abre `/vehiculos/P-002` con P-002 DISPONIBLE, batería 96, en ST-01 Ágora, sin reserva ni préstamo y `GET /api/salud` con ahora 09:10, pulsa 'Reservar 10 min' y la API responde 201 con reserva.estado=ACTIVA y reserva.expiraEn=09:20 (reservaMin=10)
- **THEN** la ficha muestra '● RESERVADO' y el panel de la reserva activa muestra la cuenta atrás 10:00

#### Scenario: [US-140] CA2 [E2-R6] u1 ve la cuenta atrás 05:00 a las 09:15
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` con ahora 09:15 (reservaMin=10)
- **THEN** el panel de la reserva muestra la cuenta atrás 05:00 y el botón 'Desbloquear' del panel está habilitado

#### Scenario: [US-140] CA3 [E2-R6] u1 ve la cuenta atrás 00:01 a las 09:19:59
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo su reserva ACTIVA de P-002 con expiraEn 09:20 y `GET /api/salud` con ahora 09:19:59 (reservaMin=10)
- **THEN** el panel de la reserva muestra la cuenta atrás 00:01 y el botón 'Desbloquear' del panel está habilitado

#### Scenario: [US-140] CA4 [E2-R6] u1 desbloquea P-002 desde el panel de la reserva a las 09:15
- **WHEN** u1 abre `/estaciones` con su reserva ACTIVA de P-002 con expiraEn 09:20 y ahora 09:15, pulsa 'Desbloquear' en el panel de la reserva y la API responde 201 con prestamo.estado=EN_CURSO y prestamo.codigo=BC-0001 (reservaMin=10)
- **THEN** aparece el panel 'Tu préstamo BC-0001' y desaparece el panel de la reserva

### Requirement: [E2-R6] Caducidad de la reserva en pantalla
Cuando la cuenta atrás llega a 00:00 (`ahora >= expiraEn`, D-073) la web MUST quitar el panel de la reserva, habilitar `Reservar <reservaMin> min` en la ficha (D-029) y mostrar 'Tu reserva ha caducado (RESERVA_CADUCADA)' sin llamar a la API (D-021, D-080). Tras el mantenimiento la web MUST seguir sin panel ni cuenta atrás, con el aviso visible, y mostrar el vehículo DISPONIBLE al reconsultar. El aviso MUST ocultarse al reservar o desbloquear con éxito.

#### Scenario: [US-140] CA5 [E2-R6] u1 ve caducar la reserva de P-002 al llegar la cuenta atrás a 00:00
- **WHEN** u1 tiene abierta `/vehiculos/P-002` con P-002 RESERVADO por u1 y el panel de la reserva visible (expiraEn 09:20), el reloj de la API pasa de 09:19:59 a 09:20:00 y el mantenimiento no se ha ejecutado (reservaMin=10)
- **THEN** desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min' habilitado, aparece el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)', la ficha sigue mostrando '● RESERVADO' y la web no envía ninguna petición para saberlo

#### Scenario: [US-140] CA6 [E2-R6] u1 ve caducar la reserva de P-002 tras el mantenimiento de las 09:21
- **WHEN** u1 tiene abierta `/vehiculos/P-002` con el panel de la reserva visible, se ejecuta POST /api/mantenimiento/ejecutar a las 09:21 (responde 200; P-002 pasa a DISPONIBLE y la reserva a CADUCADA) y el reloj de la API llega a 09:21 (reservaMin=10)
- **THEN** la ficha muestra '● DISPONIBLE', desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min' y aparece el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)'

#### Scenario: [US-140] CA7 [E2-R6] u1 ve la pantalla sin reserva tras el mantenimiento de las 09:21
- **WHEN** la pantalla de `/vehiculos/P-002` ya reconsultó tras el mantenimiento de las 09:21 (reserva CADUCADA, P-002 DISPONIBLE, `GET /api/prestamos/actual` devuelve null) con ahora 09:21 (reservaMin=10)
- **THEN** no se muestra el panel de la reserva ni cuenta atrás, el botón 'Reservar 10 min' es visible, el aviso 'Tu reserva ha caducado (RESERVA_CADUCADA)' es visible, no aparece el panel 'Tu préstamo' y la ficha muestra '● DISPONIBLE'

### Requirement: [E2-R7] Panel Tu préstamo con cronómetro
La web MUST mostrar, mientras `GET /api/prestamos/actual` devuelva un préstamo EN_CURSO del usuario de `X-Usuario`, el panel `Tu préstamo <codigo>` con `<vehiculo> · desde <estación de origen>`, el cronómetro `hh:mm:ss` que cuenta hacia arriba desde `inicio` con la hora de la API (D-025), el selector `Devolver en` y el botón `Devolver`. El cronómetro MUST NOT cambiar de aspecto al superar `excesoMin` (4 h). La web MUST NOT mostrar el préstamo de otro usuario.

#### Scenario: [US-141] CA1 [E2-R7] u1 ve el panel Tu préstamo con cronómetro 00:40:00 y Devolver deshabilitado
- **WHEN** u1 abre `/estaciones` con `GET /api/prestamos/actual` devolviendo el préstamo BC-0001 de B-001 EN_CURSO desde 09:10 en ST-01 Ágora, `GET /api/salud` con ahora 09:50 y ninguna estación elegida en el selector
- **THEN** se ve 'Tu préstamo BC-0001', 'B-001 · desde Ágora', el cronómetro 00:40:00, el selector 'Devolver en' visible y el botón 'Devolver' deshabilitado

#### Scenario: [US-141] CA2 [E2-R7] u2 no ve el panel Tu préstamo de u1
- **WHEN** u2 (X-Usuario u2) abre `/estaciones` mientras u1 tiene el préstamo de B-001 EN_CURSO, con `GET /api/prestamos/actual` devolviendo null para u2 y ahora 09:50
- **THEN** no se muestra el panel 'Tu préstamo' de u1

#### Scenario: [US-141] CA3 [E2-R7] u1 ve el cronómetro 00:00:00 al empezar el préstamo
- **WHEN** u1 abre `/estaciones` con el préstamo BC-0001 de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 09:10
- **THEN** se ve el cronómetro 00:00:00

#### Scenario: [US-141] CA4 [E2-R7] u1 ve el cronómetro 04:00:01 a las 13:10:01 sin cambio de aspecto
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 13:10:01 (exceso_min=240)
- **THEN** se ve el cronómetro 04:00:01, el panel 'Tu préstamo' sigue visible y no aparece ningún aviso ni texto añadido por el exceso

#### Scenario: [US-141] CA5 [E2-R7] u1 ve el cronómetro 04:20:00 a las 13:30 sin cambio de aspecto
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y `GET /api/salud` con ahora 13:30 (exceso_min=240)
- **THEN** se ve el cronómetro 04:20:00 y el panel 'Tu préstamo' no muestra ningún aviso ni texto añadido por el exceso

### Requirement: [E2-R7] Devolver exige elegir estación
El botón `Devolver` MUST estar deshabilitado mientras el selector `Devolver en` no tenga una estación elegida (D-028), y la web MUST NOT enviar `POST /api/prestamos/:id/devolver` sin `estacionId` ni mostrar `PARAMETRO_INVALIDO`. Al elegir una estación MUST habilitarse.

#### Scenario: [US-142] CA1 [E2-R7] u1 no puede pulsar Devolver sin estación elegida y no se envía nada
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, ahora 09:50 y ninguna estación elegida, y pulsa el botón 'Devolver' deshabilitado
- **THEN** no se envía ninguna petición POST (nunca se envía {}), el panel 'Tu préstamo' sigue visible y no se muestra aviso PARAMETRO_INVALIDO

#### Scenario: [US-142] CA2 [E2-R7] u1 elige ETSA en el selector y Devolver se habilita
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 y ahora 09:50, y elige ETSA (ST-05) en 'Devolver en'
- **THEN** el botón 'Devolver' queda habilitado y el panel 'Tu préstamo' sigue visible

### Requirement: [E2-R8] Selector Devolver en con las estaciones activas
El selector `Devolver en` MUST listar las estaciones que devuelve `GET /api/estaciones` (solo activas, D-033), también las llenas (D-026), con el id de la estación como valor y sin ninguna preseleccionada. La web MUST NOT ofrecer una estación inactiva ni enviar su id.

#### Scenario: [US-142] CA3 [E2-R8] u1 ve en el selector las 8 estaciones activas incluida la llena ST-07
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 en ST-01, la API devuelve las 8 estaciones activas ST-01 a ST-08 (ST-07 CPI con docksLibres=0) y no devuelve ST-09, y abre 'Devolver en'
- **THEN** la lista incluye las 8 estaciones activas, entre ellas 'ETSA' (ST-05) y la llena 'CPI' (ST-07), y ninguna estación está preseleccionada

#### Scenario: [US-142] CA4 [E2-R8] u1 no ve ST-09 Cubos inactiva en el selector
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, la API no devuelve ST-09 Cubos (activa=false) y abre 'Devolver en'
- **THEN** la lista no incluye ST-09 Cubos, no hay forma de enviar {estacionId: ST-09} desde la pantalla y el panel 'Tu préstamo' sigue visible

### Requirement: [E2-R9] Aviso de estación llena al devolver
Al pulsar `Devolver` la web MUST enviar `POST /api/prestamos/:id/devolver` con `{ estacionId }` de la estación elegida. Con un 409 `ESTACION_LLENA` MUST mostrar un aviso `role="status"` con el `message` de la API seguido de ' (ESTACION_LLENA)' (D-024, D-080) y mantener el panel `Tu préstamo`. Con 200 MUST NOT mostrar `ESTACION_LLENA`. La web MUST NOT comprobar los docks libres por su cuenta: la estación llena MUST poder elegirse (D-026).

#### Scenario: [US-142] CA5 [E2-R9] u1 ve el aviso ESTACION_LLENA al devolver en ST-07 con 12 de 12
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO, elige ST-07 CPI (docksLibres=0), pulsa 'Devolver' y la API responde 409 con code `ESTACION_LLENA`
- **THEN** el botón 'Devolver' estaba habilitado antes de pulsar, la petición lleva {estacionId: ST-07}, se ve el aviso con el message de la API y ' (ESTACION_LLENA)', y el panel 'Tu préstamo' sigue visible

#### Scenario: [US-142] CA6 [E2-R9] u1 devuelve en ST-07 con 11 de 12 desde la pantalla
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO, elige ST-07 CPI (docksLibres=1, límite), pulsa 'Devolver' y la API responde 200 con prestamo.estado=FINALIZADO
- **THEN** la petición lleva {estacionId: ST-07}, desaparece el panel 'Tu préstamo' y no se muestra aviso ESTACION_LLENA

### Requirement: [E2-R10] Resumen de minutos tras devolver
Tras un 200 de `POST /api/prestamos/:id/devolver` la web MUST quitar el panel `Tu préstamo` y mostrar un resumen `role="status"` con los `minutos` que devuelve la API y el nombre de la estación elegida (D-027), sin recalcular los minutos (D-075).

#### Scenario: [US-142] CA7 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50 y ve el resumen de 40 minutos
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10 en ST-01 Ágora, elige ETSA (ST-05), pulsa 'Devolver' y la API responde 200 con minutos=40, prestamo.estado=FINALIZADO y prestamo.estacionDestinoId=ST-05
- **THEN** la petición lleva {estacionId: ST-05}, desaparece el panel 'Tu préstamo' y se muestra un resumen con 40 minutos y la estación ETSA

#### Scenario: [US-142] CA8 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50:01 y ve el resumen de 41 minutos
- **WHEN** u1 abre `/estaciones` con el préstamo de B-001 EN_CURSO desde 09:10, elige ETSA (ST-05), pulsa 'Devolver' y la API responde 200 con minutos=41 y prestamo.estado=FINALIZADO
- **THEN** desaparece el panel 'Tu préstamo' y se muestra un resumen con 41 minutos y la estación ETSA
