# tarifas Specification

## Purpose

TBD - created by archiving change e3-tarifas. Update Purpose after archive.

## Requirements

### Requirement: [E3-R1] Importe base del viaje al devolver
El sistema MUST calcular al devolver el importe base con `minutos`. Una bici MUST ser gratis `biciGratisMin` minutos y luego cobrar `bloqueCent` por bloque de `bloqueMin` empezado; un patinete, `patineteDesbloqueoCent` más `patineteMinCent` por minuto (D-103). La devolución MUST responder en `prestamo` `importeCent`, `recargoCent`, `bonoAplicado` y `totalCent`, y guardarlos; el desbloqueo MUST responder `importeCent` null.

#### Scenario: [US-40] CA1 [E3-R1] u1 devuelve B-001 a los 30 min y paga 0
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:30, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (30 min; bici_gratis_min=30)
- **THEN** responde 200 con minutos=30, importeCent=0, recargoCent=0, bonoAplicado=null y totalCent=0

#### Scenario: [US-40] CA2 [E3-R1] u1 devuelve B-001 a los 31 min y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:29, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (31 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=31, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA3 [E3-R1] u1 devuelve B-001 a los 45 min y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:15, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (45 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=45, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA4 [E3-R1] u1 devuelve B-001 a los 46 min y paga 100
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:14, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=46, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-40] CA5 [E3-R1] u1 devuelve B-001 a los 30 min 01 s y paga 50
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:30:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (30 min 01 s)
- **THEN** responde 200 con minutos=31, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-40] CA6 [E3-R1] u1 devuelve B-001 a los 0 min y paga 0
- **WHEN** u1 no tiene bono, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min)
- **THEN** responde 200 con minutos=0, importeCent=0, recargoCent=0, bonoAplicado=null y totalCent=0

#### Scenario: [US-41] CA1 [E3-R1] u1 devuelve P-003 a los 10 min y paga 200
- **WHEN** u1 no tiene bono, P-003 está EN_USO (batería 92) con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; patinete_desbloqueo_cent=50; patinete_min_cent=15)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=0, bonoAplicado=null y totalCent=200

#### Scenario: [US-41] CA2 [E3-R1] u1 desbloquea B-002 y el importe queda sin calcular
- **WHEN** u1 no tiene bono, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 10:00 (préstamo en curso, aún sin devolver)
- **THEN** responde 201, B-002 pasa a EN_USO y prestamo.importeCent=null

#### Scenario: [US-41] CA3 [E3-R1] u1 devuelve P-003 a los 0 min y paga 50
- **WHEN** u1 no tiene bono, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min; patinete_desbloqueo_cent=50)
- **THEN** responde 200 con minutos=0, importeCent=50, recargoCent=0, bonoAplicado=null y totalCent=50

#### Scenario: [US-41] CA4 [E3-R1] u1 devuelve P-003 a 1 s y paga 65
- **WHEN** u1 no tiene bono, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (1 s; minutos=1)
- **THEN** responde 200 con minutos=1, importeCent=65, recargoCent=0, bonoAplicado=null y totalCent=65

### Requirement: [E3-R2] Bono vigente en el importe del viaje
El sistema MUST aplicar el bono cuya vigencia (`desde` a `hasta`, ambos incluidos, Europe/Madrid) contiene el día de inicio del préstamo; uno caducado o futuro MUST ignorarse. Con bono, una bici MUST ser gratis `biciBonoGratisMin` minutos. Con PLUS, un patinete MUST rebajarse `plusDescuentoPct` por ciento, con las mitades hacia arriba; BASICO no cambia el patinete. `bonoAplicado` MUST ser `BASICO`, `PLUS` o null sin bono vigente.

#### Scenario: [US-42] CA1 [E3-R2] u2 con BONO_PLUS paga 100 por 90 min en bici
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:30 (90 min; bici_bono_gratis_min=60; bloque_min=15; bloque_cent=50)
- **THEN** responde 200 con minutos=90, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-42] CA2 [E3-R2] u2 con BONO_PLUS paga 100 por 10 min en patinete
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; plus_descuento_pct=50)
- **THEN** responde 200 con minutos=10, importeCent=100, recargoCent=0, bonoAplicado=PLUS y totalCent=100

#### Scenario: [US-42] CA3 [E3-R2] u2 con BONO_PLUS paga 108 por 11 min en patinete
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:49, sin otros cargos hoy, y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 cent x 50 % = 107,5)
- **THEN** responde 200 con minutos=11, importeCent=108, recargoCent=0, bonoAplicado=PLUS y totalCent=108

#### Scenario: [US-42] CA4 [E3-R2] u3 con BONO_BASICO caducado paga 100 por 60 min
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-42] CA5 [E3-R2] u1 con BONO_BASICO paga 0 por 60 min
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min; bici_bono_gratis_min=60)
- **THEN** responde 200 con minutos=60, importeCent=0, recargoCent=0, bonoAplicado=BASICO y totalCent=0

#### Scenario: [US-42] CA6 [E3-R2] u1 con BONO_BASICO paga 50 por 61 min
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 08:59, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (61 min)
- **THEN** responde 200 con minutos=61, importeCent=50, recargoCent=0, bonoAplicado=BASICO y totalCent=50

#### Scenario: [US-42] CA7 [E3-R2] u1 con BONO_BASICO paga 200 en patinete sin descuento
- **WHEN** u1 tiene BONO_BASICO del 2026-12-01 al 2026-12-30, P-003 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el patinete no cambia)
- **THEN** responde 200 con minutos=10, importeCent=200, recargoCent=0, bonoAplicado=BASICO y totalCent=200

#### Scenario: [US-43] CA1 [E3-R2] u2 usa el bono el primer día de vigencia
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-15 09:00 (primer día del bono, desde incluido) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-15 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=0, recargoCent=0, bonoAplicado=PLUS y totalCent=0

#### Scenario: [US-43] CA2 [E3-R2] u2 sin bono el día antes de desde
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-14 09:00 (un día antes de desde) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-14 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-43] CA3 [E3-R2] u2 usa el bono el último día aunque devuelva el 15-dic
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-14 21:50 (último día del bono, hasta incluido; la devolución es ya el 15-dic) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 00:10 (140 min)
- **THEN** responde 200 con minutos=140, importeCent=300, recargoCent=0, bonoAplicado=PLUS y totalCent=300

#### Scenario: [US-43] CA4 [E3-R2] u2 sin bono un día después de hasta
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-15 09:00 (un día después de hasta) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

#### Scenario: [US-43] CA5 [E3-R2] u3 usa el bono el último día aunque devuelva el 1-dic
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-11-30 21:50 (último día del bono; la devolución es el 1-dic) y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min)
- **THEN** responde 200 con minutos=140, importeCent=300, recargoCent=0, bonoAplicado=BASICO y totalCent=300

#### Scenario: [US-43] CA6 [E3-R2] u1 sin bono si su BONO_PLUS aún no es vigente
- **WHEN** u1 tiene BONO_PLUS contratado del 2026-12-05 al 2027-01-03 (aún no vigente), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
- **THEN** responde 200 con minutos=60, importeCent=100, recargoCent=0, bonoAplicado=null y totalCent=100

### Requirement: [E3-R3] Tope diario del importe por usuario
El sistema MUST limitar el importe a `min(importe con bono, max(0, topeDiarioCent - ya pagado hoy))`, donde "ya pagado hoy" es la suma de `importeCent` de los préstamos FINALIZADO del mismo usuario devueltos el día de la devolución (Europe/Madrid). El tope MUST aplicarse después del bono (D-053) y ser por usuario. El recargo de [E3-R4] MUST NOT limitarse ni contar para el tope.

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

### Requirement: [E3-R4] Recargo por superar las 4 horas
El sistema MUST sumar `recargoCent` al cobro de una devolución con `excedido = true` (E2-R12: `minutos` mayor que `excesoMin`, o préstamo ya marcado por el mantenimiento). Con exactamente `excesoMin` minutos MUST NOT cobrar recargo. El recargo MUST calcularse aparte: se suma después del tope diario, aunque el tope esté alcanzado, y no cuenta para el tope de los viajes siguientes. `totalCent = importeCent + recargoCent`.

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

### Requirement: [E3-R5] Bloqueo de 7 días tras dos excesos en 30 días
El sistema MUST bloquear `bloqueoDias` días desde su devolución cada exceso con otro anterior a menos de `ventanaExcesosDias` días (720 h: con exactamente 720 h no cuenta), también si ya hubo bloqueo (D-104). El bloqueo MUST durar mientras `now < hasta` (D-072) y dar 409 `USUARIO_BLOQUEADO` al reservar o desbloquear (E2-R3). MUST nacer al devolver, no al marcarlo el mantenimiento. La devolución MUST responder `bloqueo`: null o `{ hasta }` en ISO UTC.

#### Scenario: [US-47] CA1 [E3-R5] u3 bloqueada no puede desbloquear B-002
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00 (bloqueada hasta 2026-11-27 12:00), B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-25 10:00
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA2 [E3-R5] u3 bloqueada no puede reservar B-002
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/reservar con X-Reloj 2026-11-25 10:00
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA3 [E3-R5] u3 sigue bloqueada un segundo antes del fin
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 11:59:59
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA4 [E3-R5] u3 desbloquea B-002 al terminar el bloqueo
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00, B-002 está DISPONIBLE en ST-01 y u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 12:00:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-47] CA5 [E3-R5] u1 sigue bloqueada un segundo antes de 2026-12-08 13:30
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:29:59
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-47] CA6 [E3-R5] u1 desbloquea B-002 en el fin exacto del bloqueo
- **WHEN** u1 tiene excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:30:00 (fin del bloqueo exclusivo)
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA1 [E3-R5] u1 devuelve su segundo exceso en 11 días y queda bloqueada
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (260 min, segundo exceso en 11 días)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-48] CA2 [E3-R5] u1 con un único exceso puede desbloquear
- **WHEN** u1 tiene un único exceso devuelto el 2026-12-01 13:30, B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA3 [E3-R5] u1 con excesos separados 61 días puede desbloquear
- **WHEN** u1 tiene excesos devueltos el 2026-10-01 12:00 y el 2026-12-01 13:30 (61 días entre ambos, fuera de la ventana), B-002 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-48] CA4 [E3-R5] el mantenimiento marca el exceso sin bloquear
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y se hace POST /api/mantenimiento/ejecutar con X-Reloj 2026-12-01 13:30 (260 min, el viaje sigue en curso)
- **THEN** responde 200 con prestamosExcedidos=1 y el préstamo sigue EN_CURSO con excedido=true

#### Scenario: [US-48] CA5 [E3-R5] u1 devuelve un préstamo ya marcado y queda bloqueada
- **WHEN** u1 tiene un exceso devuelto el 2026-11-20 12:00, B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 marcado excedido por el mantenimiento a las 13:30, sin otros cargos hoy, y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 14:00 (290 min)
- **THEN** responde 200 con minutos=290, excedido=true, importeCent=600, recargoCent=500, totalCent=1100 y bloqueo.hasta igual a 2026-12-08 14:00 (Europe/Madrid)

#### Scenario: [US-48] CA6 [E3-R5] u1 sin bloqueo con exceso previo a exactamente 720 h
- **WHEN** u1 tiene un exceso devuelto el 2026-11-01 13:30:00 (exactamente 720 h antes), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
- **THEN** responde 200 con excedido=true y bloqueo=null

#### Scenario: [US-48] CA7 [E3-R5] u1 bloqueada con exceso previo a 719 h 59 min 59 s
- **WHEN** u1 tiene un exceso devuelto el 2026-11-01 13:30:01 (719 h 59 min 59 s antes), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-01 09:10 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-08 13:30 (Europe/Madrid)

#### Scenario: [US-48] CA8 [E3-R5] u3 con bloqueo ya terminado se bloquea de nuevo en el tercer exceso
- **WHEN** u3 tiene excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00 (bloqueo ya terminado el 2026-11-27 12:00), B-001 está EN_USO con préstamo EN_CURSO iniciado 2026-12-05 09:10 y u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-05 13:30 (260 min, tercer exceso a 15 días del segundo)
- **THEN** responde 200 con excedido=true y bloqueo.hasta igual a 2026-12-12 13:30 (Europe/Madrid)
