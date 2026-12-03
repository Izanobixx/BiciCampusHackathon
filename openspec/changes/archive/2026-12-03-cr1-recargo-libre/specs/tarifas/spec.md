## ADDED Requirements

### Requirement: [CR1-C5] Recargo de 1,00 € en la devolución libre
El sistema MUST sumar `recargoLibreCent` a `recargoCent` en toda devolución con `zonaId` (D-053). El recargo libre MUST NOT descontarse con bono ni limitarse por el tope diario, y MUST sumarse al recargo por exceso de [E3-R4] si el viaje está `excedido`. Una incidencia LEVE del titular MUST NOT impedir el cobro. `totalCent = importeCent + recargoCent`.

#### Scenario: [US-135] CA1 [CR1-C5] u1 devuelve P-017 en Z-01 tras 10 min y paga 300
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con batería 20 y préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; patinete_desbloqueo_cent=50; patinete_min_cent=15; recargo_libre_cent=100; descarga_min_por_punto=3)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=100, totalCent=300 y bateria=17

#### Scenario: [US-135] CA2 [CR1-C5] u2 con BONO_PLUS devuelve P-004 en Z-03 y paga 200
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, sin otros cargos hoy, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; recargo_libre_cent=100)
- **THEN** responde 200 con minutos=10, bonoAplicado=PLUS, importeCent=100, recargoCent=100, totalCent=200 y bateria=85, y P-004 pasa a FUERA_DE_ESTACION

#### Scenario: [US-135] CA3 [CR1-C5] u1 con incidencia LEVE propia paga el recargo libre
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40, u1 reportó a las 09:45 una incidencia LEVE (POST /api/vehiculos/P-017/incidencias {tipo: LUCES, descripcion: Luz trasera no enciende}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200, recargoCent=100 y totalCent=300, y P-017 pasa a FUERA_DE_ESTACION

#### Scenario: [US-135] CA6 [CR1-C5] u1 excedido en devolución libre paga recargo 600 y total 1200
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; recargo_cent=500; recargo_libre_cent=100; tope_diario_cent=600)
- **THEN** responde 200 con excedido=true, recargoCent=600 (500 + 100), importeCent=600 y totalCent=1200

### Requirement: [CR1-C5] Una GRAVE del titular anula también el recargo libre
El sistema MUST dejar `importeCent`, `recargoCent` y `totalCent` a 0 en una devolución con `zonaId` cuando el titular tiene una incidencia GRAVE propia sobre el vehículo de su préstamo EN_CURSO: [E4-R7] gana y el recargo libre no se cobra (D-053). El vehículo MUST quedar AVERIADO conservando `zonaId` y con `estacionId` null (D-061).

#### Scenario: [US-135] CA5 [CR1-C5] u1 con GRAVE propia no paga ni recargo libre
- **WHEN** P-017 está EN_USO con préstamo EN_CURSO de u1 iniciado 2026-12-01 09:40, u1 reportó a las 09:45 una incidencia GRAVE (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0, recargoCent=0 y totalCent=0 (E4-R7 gana: el recargo libre no se cobra), y P-017 pasa a AVERIADO con zonaId=Z-01 y estacionId=null

### Requirement: [CR1-C4] Una GRAVE ajena no anula el cobro de la devolución libre
El sistema MUST cobrar importe y recargo libre de una devolución con `zonaId` aunque otro usuario haya reportado una incidencia GRAVE sobre el vehículo: [E4-R7] solo aplica a la incidencia del titular. El vehículo MUST quedar AVERIADO con `zonaId` y `estacionId` null (D-061).

#### Scenario: [US-135] CA4 [CR1-C4] u1 con GRAVE de u2 sobre P-017 paga 300 y P-017 queda AVERIADO
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO de u1 iniciado 2026-12-01 09:40, u2 reportó a las 09:45 una incidencia GRAVE sobre P-017 (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}) y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200, recargoCent=100 y totalCent=300 (E4-R7 solo aplica a la incidencia del titular), y P-017 pasa a AVERIADO con zonaId=Z-01 y estacionId=null

### Requirement: [CR1-C5] El tope diario no incluye el recargo de devolución libre
El sistema MUST aplicar el tope diario a `importeCent` en una devolución con `zonaId` igual que en estación (D-065) y MUST NOT contar `recargoCent` previo en "ya pagado hoy". El recargo libre MUST sumarse después del bono y del tope (D-053), aunque el tope esté alcanzado.

#### Scenario: [US-136] CA1 [CR1-C5] u1 con 5,00 € pagados hoy paga 100 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100, recargoCent=100 y totalCent=200

#### Scenario: [US-136] CA2 [CR1-C5] u1 con 5,00 € de tarifa y 1,00 € de recargo previo paga 100 y 100
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=500 y recargoCent=100 (recargo libre previo), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100 y recargoCent=100 (el recargo previo no cuenta para el tope)

#### Scenario: [US-136] CA3 [CR1-C5] u1 con 4,00 € pagados hoy alcanza el tope justo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=400 (el tope quedará justo alcanzado), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=200 y recargoCent=100

#### Scenario: [US-136] CA4 [CR1-C5] u1 con 6,00 € pagados hoy paga 0 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0 y recargoCent=100

#### Scenario: [US-136] CA5 [CR1-C5] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con minutos=10, bonoAplicado=PLUS, importeCent=50 (200 con bono 100, el tope deja 50), recargoCent=100 y totalCent=150

## MODIFIED Requirements

### Requirement: [E3-R3] Tope diario del importe por usuario
El sistema MUST limitar el importe a `min(importe con bono, max(0, topeDiarioCent - ya pagado hoy))`, donde "ya pagado hoy" es la suma de `importeCent` de los préstamos FINALIZADO del mismo usuario devueltos el día de la devolución (Europe/Madrid). El tope MUST aplicarse después del bono (D-053) y ser por usuario, también en las devoluciones en zona (D-065). El recargo de [E3-R4] y el recargo de devolución libre `recargoLibreCent` ([CR1-C5]) MUST NOT limitarse ni contar para el tope.

#### Scenario: [US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200; tope_diario_cent=600)
- **THEN** responde 200 con importeCent=100, recargoCent=0 y totalCent=100

#### Scenario: [US-44] CA2 [E3-R3] u1 con 400 pagados hoy paga 200 y alcanza el tope justo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=400, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200; tope justo alcanzado)
- **THEN** responde 200 con importeCent=200, recargoCent=0 y totalCent=200

#### Scenario: [US-44] CA3 [E3-R3] u1 con el tope superado paga 0
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600 (tope superado), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:14 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min; tarifa 100)
- **THEN** responde 200 con importeCent=0, recargoCent=0 y totalCent=0

#### Scenario: [US-44] CA4 [E3-R3] el tope de u1 no afecta a u2
- **WHEN** u2 tiene BONO_PLUS vigente, u1 ya pagó 600 hoy, u2 no tiene otros cargos hoy, P-003 está EN_USO con préstamo EN_CURSO de u2 iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el tope es por usuario)
- **THEN** responde 200 con importeCent=100, recargoCent=0 y totalCent=100

#### Scenario: [US-44] CA5 [E3-R3] el día del tope es el de la devolución
- **WHEN** u1 no tiene bono, u1 pagó importeCent=600 el 2026-11-30 y nada el 2026-12-01, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-30 21:50 (el día que cuenta es el de la devolución) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min; tarifa 400)
- **THEN** responde 200 con minutos=140, importeCent=400, recargoCent=0 y totalCent=400

#### Scenario: [US-44] CA6 [E3-R3] u1 con 5,00 € pagados hoy alcanza el tope y paga 100 más 100 de recargo
- **WHEN** u1 no tiene bono, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tarifa 200; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=100 (tope alcanzado) y recargoCent=100 (fuera del tope)

#### Scenario: [US-44] CA7 [E3-R3] u1 con 6,00 € y recargo previo paga 0 de tarifa y 100 de recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600 y recargoCent=100 (recargo libre previo), P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 09:50 (10 min; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=0 y recargoCent=100

#### Scenario: [US-45] CA1 [E3-R3] u2 con BONO_PLUS y 550 pagados paga 50 (no 25)
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=550, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200, con bono 100, el tope deja 50; no 25)
- **THEN** responde 200 con minutos=10, importeCent=50, recargoCent=0, bonoAplicado=PLUS y totalCent=50

#### Scenario: [US-45] CA2 [E3-R3] u2 con BONO_PLUS y 500 pagados paga 100 hasta el tope justo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=500, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, cabe justo hasta el tope)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-45] CA3 [E3-R3] u2 con BONO_PLUS y el tope alcanzado paga 0
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=600, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, tope ya alcanzado)
- **THEN** responde 200 con minutos=10, importeCent=0, recargoCent=0, bonoAplicado=PLUS y totalCent=0

#### Scenario: [US-45] CA4 [E3-R3] u2 con BONO_PLUS redondea 108 y el tope deja 50
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:49 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 con tarifa, 108 con bono tras redondeo, el tope deja 50)
- **THEN** responde 200 con minutos=11, importeCent=50, recargoCent=0, bonoAplicado=PLUS y totalCent=50

#### Scenario: [US-45] CA5 [E3-R3] u1 con BONO_BASICO y 580 pagados paga 20
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, hoy ya tiene un préstamo FINALIZADO con importeCent=580, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:30 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (90 min; con bono 30 extra = 2 bloques = 100, el tope deja 20)
- **THEN** responde 200 con minutos=90, importeCent=20, recargoCent=0, bonoAplicado=BASICO y totalCent=20

#### Scenario: [US-45] CA6 [E3-R3] u2 con BONO_PLUS a 300 min limita a 600 y suma recargo 500
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:00 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (300 min; con bono 240 extra = 16 bloques = 800; tope 600; recargo aparte)
- **THEN** responde 200 con minutos=300, excedido=true, importeCent=600, recargoCent=500, bonoAplicado=PLUS y totalCent=1100

#### Scenario: [US-45] CA7 [E3-R3] el recargo de 500 ya pagado no cuenta para el tope
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=400 y recargoCent=500 (el recargo no cuenta para el tope), P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, quedan 200 hasta el tope)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-45] CA8 [E3-R3] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, hoy ya tiene un préstamo FINALIZADO con importeCent=550, P-004 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:40 y u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03} con X-Reloj 2026-12-01 09:50 (10 min; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100)
- **THEN** responde 200 con importeCent=50 (primero el bono: 200 pasa a 100; después el tope: faltan 50) y recargoCent=100

### Requirement: [E3-R4] Recargo por superar las 4 horas
El sistema MUST sumar `recargoCent` al cobro de una devolución con `excedido = true` (E2-R12: `minutos` mayor que `excesoMin`, o préstamo ya marcado por el mantenimiento). Con exactamente `excesoMin` minutos MUST NOT cobrar recargo. El recargo MUST sumarse después del tope diario, aunque esté alcanzado, y no cuenta para el tope de los viajes siguientes. Con `zonaId` MUST sumarse además `recargoLibreCent` ([CR1-C5]). `totalCent = importeCent + recargoCent`.

#### Scenario: [US-46] CA1 [E3-R4] u1 a 260 min paga 600 más recargo 500
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (4 h 20 min = 260 min; tarifa 800 limitada a 600)
- **THEN** responde 200 con minutos=260, excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA2 [E3-R4] u1 a 240 min 01 s paga recargo
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00:01 (240 min 01 s; minutos=241)
- **THEN** responde 200 con minutos=241, excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA3 [E3-R4] u1 a exactamente 240 min no paga recargo
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (exactamente 240 min; no supera las 4 h; exceso_min=240)
- **THEN** responde 200 con minutos=240, excedido=false, importeCent=600, recargoCent=0 y totalCent=600

#### Scenario: [US-46] CA4 [E3-R4] u1 con tope alcanzado paga solo el recargo
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=600, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:01 (241 min; el recargo va después del tope)
- **THEN** responde 200 con minutos=241, excedido=true, importeCent=0, recargoCent=500 y totalCent=500

#### Scenario: [US-46] CA5 [E3-R4] un recargo ya pagado no reduce el siguiente importe
- **WHEN** u1 no tiene bono, hoy ya tiene un préstamo FINALIZADO con importeCent=100 y recargoCent=500 (el recargo no cuenta para el tope), P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200)
- **THEN** responde 200 con importeCent=200, recargoCent=0 y totalCent=200

#### Scenario: [US-46] CA6 [E3-R4] u1 excedido devuelve P-017 en Z-01 y paga recargo 600
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; tope_diario_cent=600; recargo_cent=500; recargo_libre_cent=100)
- **THEN** responde 200 con excedido=true, importeCent=600, recargoCent=600 y totalCent=1200

#### Scenario: [US-46] CA7 [E3-R4] u1 excedido devuelve B-001 en ST-05 y paga recargo 500
- **WHEN** u1 no tiene bono, sin otros cargos hoy, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; tope_diario_cent=600; recargo_cent=500)
- **THEN** responde 200 con excedido=true, importeCent=600, recargoCent=500 y totalCent=1100

#### Scenario: [US-46] CA8 [E3-R4] u1 excedido devuelve P-017 en ST-06 sin recargo libre
- **WHEN** u1 no tiene bono, sin otros cargos hoy, P-017 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06} con X-Reloj 2026-12-01 13:30 (4 h 20 min; exceso_min=240; recargo_cent=500)
- **THEN** responde 200 con excedido=true y recargoCent=500 (devolución en estación: sin recargo libre)
