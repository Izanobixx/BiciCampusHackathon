# Historias E3

Decisión de plan (por tiempo): exactamente 3 changes de API (e3-tarifas, e3-bonos, e3-cuenta), aunque superen las 3 historias por change.

## [US-40] Cobrar el viaje en bici por bloques tras la media hora gratis
Épica: E3 | Cubre: E3-R1 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: D-103
Como USUARIO quiero que mi viaje en bici se cobre por bloques de 15 minutos tras 30 minutos gratis para saber lo que pago al devolverla.

Escenario: [US-40] CA1 [E3-R1] u1 devuelve B-001 a los 30 min y paga 0
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:30, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (30 min)
  Entonces responde 200 con minutos=30; importeCent=0; recargoCent=0; bonoAplicado=null; totalCent=0
  Origen: B-01

Escenario: [US-40] CA2 [E3-R1] u1 devuelve B-001 a los 31 min y paga 50
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:29, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (31 min)
  Entonces responde 200 con minutos=31; importeCent=50; recargoCent=0; bonoAplicado=null; totalCent=50
  Origen: B-02

Escenario: [US-40] CA3 [E3-R1] u1 devuelve B-001 a los 45 min y paga 50
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:15, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (45 min)
  Entonces responde 200 con minutos=45; importeCent=50; recargoCent=0; bonoAplicado=null; totalCent=50
  Origen: B-03

Escenario: [US-40] CA4 [E3-R1] u1 devuelve B-001 a los 46 min y paga 100
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:14, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min)
  Entonces responde 200 con minutos=46; importeCent=100; recargoCent=0; bonoAplicado=null; totalCent=100
  Origen: B-04

Escenario: [US-40] CA5 [E3-R1] u1 devuelve B-001 a los 30 min 01 s y paga 50
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:30:00, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (30 min 01 s)
  Entonces responde 200 con minutos=31; importeCent=50; recargoCent=0; bonoAplicado=null; totalCent=50
  Origen: B-05

Escenario: [US-40] CA6 [E3-R1] u1 devuelve B-001 a los 0 min y paga 0
  Dado u1 sin bono; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min)
  Entonces responde 200 con minutos=0; importeCent=0; recargoCent=0; bonoAplicado=null; totalCent=0
  Origen: B-56

## [US-41] Cobrar el viaje en patinete con desbloqueo y minuto
Épica: E3 | Cubre: E3-R1 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: D-103
Como USUARIO quiero que mi viaje en patinete se cobre con desbloqueo más minutos para saber lo que pago al devolverlo.

Escenario: [US-41] CA1 [E3-R1] u1 devuelve P-003 a los 10 min y paga 200
  Dado u1 sin bono; P-003 EN_USO (batería 92), préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min)
  Entonces responde 200 con minutos=10; importeCent=200; recargoCent=0; bonoAplicado=null; totalCent=200
  Origen: B-06

Escenario: [US-41] CA2 [E3-R1] u1 desbloquea B-002 y el importe queda sin calcular
  Dado u1 sin bono; B-002 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 10:00 (préstamo en curso, aún sin devolver)
  Entonces responde 201, B-002 pasa a EN_USO y importeCent=null
  Origen: B-55

Escenario: [US-41] CA3 [E3-R1] u1 devuelve P-003 a los 0 min y paga 50
  Dado u1 sin bono; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:00 (0 min)
  Entonces responde 200 con minutos=0; importeCent=50; recargoCent=0; bonoAplicado=null; totalCent=50
  Origen: B-57

Escenario: [US-41] CA4 [E3-R1] u1 devuelve P-003 a 1 s y paga 65
  Dado u1 sin bono; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:00:00, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00:01 (1 s; minutos=1)
  Entonces responde 200 con minutos=1; importeCent=65; recargoCent=0; bonoAplicado=null; totalCent=65
  Origen: B-58

## [US-42] Aplicar el bono vigente al importe del viaje
Épica: E3 | Cubre: E3-R2 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: -
Como USUARIO con bono quiero que mi bono rebaje el importe del viaje para pagar menos.

Escenario: [US-42] CA1 [E3-R2] u2 con BONO_PLUS paga 100 por 90 min en bici
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:30 (90 min)
  Entonces responde 200 con minutos=90; importeCent=100; recargoCent=0; bonoAplicado=PLUS; totalCent=100
  Origen: B-07

Escenario: [US-42] CA2 [E3-R2] u2 con BONO_PLUS paga 100 por 10 min en patinete
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min)
  Entonces responde 200 con minutos=10; importeCent=100; recargoCent=0; bonoAplicado=PLUS; totalCent=100
  Origen: B-08

Escenario: [US-42] CA3 [E3-R2] u2 con BONO_PLUS paga 108 por 11 min en patinete
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:49, sin otros cargos hoy
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 cent x 50 % = 107,5)
  Entonces responde 200 con minutos=11; importeCent=108; recargoCent=0; bonoAplicado=PLUS; totalCent=108
  Origen: B-09

Escenario: [US-42] CA4 [E3-R2] u3 con BONO_BASICO caducado paga 100 por 60 min
  Dado u3 BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy
  Cuando u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=100; recargoCent=0; bonoAplicado=null; totalCent=100
  Origen: B-10

Escenario: [US-42] CA5 [E3-R2] u1 con BONO_BASICO paga 0 por 60 min
  Dado u1 con BONO_BASICO del 2026-12-01 al 2026-12-30; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=0; recargoCent=0; bonoAplicado=BASICO; totalCent=0
  Origen: B-11

Escenario: [US-42] CA6 [E3-R2] u1 con BONO_BASICO paga 50 por 61 min
  Dado u1 con BONO_BASICO del 2026-12-01 al 2026-12-30; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 08:59, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (61 min)
  Entonces responde 200 con minutos=61; importeCent=50; recargoCent=0; bonoAplicado=BASICO; totalCent=50
  Origen: B-12

Escenario: [US-42] CA7 [E3-R2] u1 con BONO_BASICO paga 200 en patinete sin descuento
  Dado u1 con BONO_BASICO del 2026-12-01 al 2026-12-30; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50, sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el patinete no cambia)
  Entonces responde 200 con minutos=10; importeCent=200; recargoCent=0; bonoAplicado=BASICO; totalCent=200
  Origen: B-13

## [US-43] Respetar las fechas de vigencia del bono
Épica: E3 | Cubre: E3-R2 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: -
Como USUARIO con bono quiero que el bono solo cuente dentro de sus fechas, incluidos el primer y el último día, para que el cobro sea justo.

Escenario: [US-43] CA1 [E3-R2] u2 usa el bono el primer día de vigencia
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-11-15 09:00 (primer día del bono, desde incluido)
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-15 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=0; recargoCent=0; bonoAplicado=PLUS; totalCent=0
  Origen: B-14

Escenario: [US-43] CA2 [E3-R2] u2 sin bono el día antes de desde
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-11-14 09:00 (un día antes de desde)
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-11-14 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=100; recargoCent=0; bonoAplicado=null; totalCent=100
  Origen: B-15

Escenario: [US-43] CA3 [E3-R2] u2 usa el bono el último día aunque devuelva el 15-dic
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-14 21:50 (último día del bono, hasta incluido; la devolución es ya el 15-dic)
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 00:10 (140 min)
  Entonces responde 200 con minutos=140; importeCent=300; recargoCent=0; bonoAplicado=PLUS; totalCent=300
  Origen: B-16

Escenario: [US-43] CA4 [E3-R2] u2 sin bono un día después de hasta
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-15 09:00 (un día después de hasta)
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-15 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=100; recargoCent=0; bonoAplicado=null; totalCent=100
  Origen: B-17

Escenario: [US-43] CA5 [E3-R2] u3 usa el bono el último día aunque devuelva el 1-dic
  Dado u3 BONO_BASICO del 2026-11-01 al 2026-11-30; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-11-30 21:50 (último día del bono; la devolución es el 1-dic)
  Cuando u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min)
  Entonces responde 200 con minutos=140; importeCent=300; recargoCent=0; bonoAplicado=BASICO; totalCent=300
  Origen: B-18

Escenario: [US-43] CA6 [E3-R2] u1 sin bono si su BONO_PLUS aún no es vigente
  Dado u1 con BONO_PLUS contratado del 2026-12-05 al 2027-01-03 (aún no vigente); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (60 min)
  Entonces responde 200 con minutos=60; importeCent=100; recargoCent=0; bonoAplicado=null; totalCent=100
  Origen: B-19

## [US-44] Limitar el importe diario de un usuario al tope de 600
Épica: E3 | Cubre: E3-R3 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: -
Como USUARIO quiero que lo que pago en un día no pase de 600 céntimos para que un día de uso no me salga caro.

Escenario: [US-44] CA1 [E3-R3] u1 con 500 pagados hoy paga solo 100 de una tarifa de 200
  Dado u1 sin bono; hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=500; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200)
  Entonces responde 200 con importeCent=100; recargoCent=0; totalCent=100
  Origen: B-20

Escenario: [US-44] CA2 [E3-R3] u1 con 400 pagados hoy paga 200 y alcanza el tope justo
  Dado u1 sin bono; hoy ya tiene un préstamo FINALIZADO con importeCent=400; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200; tope justo alcanzado)
  Entonces responde 200 con importeCent=200; recargoCent=0; totalCent=200
  Origen: B-21

Escenario: [US-44] CA3 [E3-R3] u1 con el tope superado paga 0
  Dado u1 sin bono; hoy ya tiene un préstamo FINALIZADO con importeCent=600 (tope superado); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:14
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (46 min; tarifa 100)
  Entonces responde 200 con importeCent=0; recargoCent=0; totalCent=0
  Origen: B-22

Escenario: [US-44] CA4 [E3-R3] el tope de u1 no afecta a u2
  Dado u2 BONO_PLUS vigente; u1 ya pagó 600 hoy; u2 sin otros cargos hoy; P-003 EN_USO, préstamo EN_CURSO de u2 iniciado 2026-12-01 10:50
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; el tope es por usuario)
  Entonces responde 200 con importeCent=100; recargoCent=0; totalCent=100
  Origen: B-23

Escenario: [US-44] CA5 [E3-R3] el día del tope es el de la devolución
  Dado u1 sin bono; u1 pagó importeCent=600 el 2026-11-30 y nada el 2026-12-01; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-11-30 21:50 (el día que cuenta es el de la devolución)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 00:10 (140 min; tarifa 400)
  Entonces responde 200 con minutos=140; importeCent=400; recargoCent=0; totalCent=400
  Origen: B-24

## [US-45] Aplicar el tope diario después del bono
Épica: E3 | Cubre: E3-R3 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: D-053
Como USUARIO con bono quiero que el tope diario se aplique sobre el importe ya rebajado por el bono para no pagar de más.

Escenario: [US-45] CA1 [E3-R3] u2 con BONO_PLUS y 550 pagados paga 50 (no 25)
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; hoy (2026-12-01) ya tiene un préstamo FINALIZADO con importeCent=550; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200, con bono 100, tope deja 50; no 25)
  Entonces responde 200 con minutos=10; importeCent=50; recargoCent=0; bonoAplicado=PLUS; totalCent=50
  Origen: B-103

Escenario: [US-45] CA2 [E3-R3] u2 con BONO_PLUS y 500 pagados paga 100 hasta el tope justo
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; hoy ya tiene un préstamo FINALIZADO con importeCent=500; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, cabe justo hasta el tope)
  Entonces responde 200 con minutos=10; importeCent=100; recargoCent=0; bonoAplicado=PLUS; totalCent=100
  Origen: B-104

Escenario: [US-45] CA3 [E3-R3] u2 con BONO_PLUS y el tope alcanzado paga 0
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; hoy ya tiene un préstamo FINALIZADO con importeCent=600; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, tope ya alcanzado)
  Entonces responde 200 con minutos=10; importeCent=0; recargoCent=0; bonoAplicado=PLUS; totalCent=0
  Origen: B-105

Escenario: [US-45] CA4 [E3-R3] u2 con BONO_PLUS redondea 108 y el tope deja 50
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; hoy ya tiene un préstamo FINALIZADO con importeCent=550; P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:49
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (11 min; 215 con tarifa, 108 con bono tras redondeo, tope deja 50)
  Entonces responde 200 con minutos=11; importeCent=50; recargoCent=0; bonoAplicado=PLUS; totalCent=50
  Origen: B-106

Escenario: [US-45] CA5 [E3-R3] u1 con BONO_BASICO y 580 pagados paga 20
  Dado u1 con BONO_BASICO del 2026-12-01 al 2026-12-30; hoy ya tiene un préstamo FINALIZADO con importeCent=580; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 08:30
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 10:00 (90 min; con bono 30 extra = 2 bloques = 100, tope deja 20)
  Entonces responde 200 con minutos=90; importeCent=20; recargoCent=0; bonoAplicado=BASICO; totalCent=20
  Origen: B-107

Escenario: [US-45] CA6 [E3-R3] u2 con BONO_PLUS a 300 min limita a 600 y suma recargo 500
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; sin otros cargos hoy; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 08:00
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (300 min; con bono 240 extra = 16 bloques = 800; tope 600; recargo aparte)
  Entonces responde 200 con minutos=300; excedido=true; importeCent=600; recargoCent=500; bonoAplicado=PLUS; totalCent=1100
  Origen: B-108

Escenario: [US-45] CA7 [E3-R3] el recargo de 500 ya pagado no cuenta para el tope
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14; hoy ya tiene un préstamo FINALIZADO con importeCent=400 y recargoCent=500 (el recargo no cuenta para el tope); P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; con bono 100, quedan 200 hasta el tope)
  Entonces responde 200 con minutos=10; importeCent=100; recargoCent=0; bonoAplicado=PLUS; totalCent=100
  Origen: B-109

## [US-46] Cobrar un recargo por superar las 4 horas
Épica: E3 | Cubre: E3-R4 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: -
Como USUARIO quiero conocer el recargo de 500 que se cobra si paso de 4 horas para devolver a tiempo.

Escenario: [US-46] CA1 [E3-R4] u1 a 260 min paga 600 más recargo 500
  Dado u1 sin bono, sin otros cargos hoy; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (4 h 20 min = 260 min; tarifa 800 limitada a 600)
  Entonces responde 200 con minutos=260; excedido=true; importeCent=600; recargoCent=500; totalCent=1100
  Origen: B-25

Escenario: [US-46] CA2 [E3-R4] u1 a 240 min 01 s paga recargo
  Dado u1 sin bono, sin otros cargos hoy; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00:01 (240 min 01 s; minutos=241)
  Entonces responde 200 con minutos=241; excedido=true; importeCent=600; recargoCent=500; totalCent=1100
  Origen: B-26

Escenario: [US-46] CA3 [E3-R4] u1 a exactamente 240 min no paga recargo
  Dado u1 sin bono, sin otros cargos hoy; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:00 (exactamente 240 min; no supera las 4 h)
  Entonces responde 200 con minutos=240; excedido=false; importeCent=600; recargoCent=0; totalCent=600
  Origen: B-27

Escenario: [US-46] CA4 [E3-R4] u1 con tope alcanzado paga solo el recargo
  Dado u1 sin bono; hoy ya tiene un préstamo FINALIZADO con importeCent=600; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:01 (241 min; el recargo va después del tope)
  Entonces responde 200 con minutos=241; excedido=true; importeCent=0; recargoCent=500; totalCent=500
  Origen: B-28

Escenario: [US-46] CA5 [E3-R4] un recargo ya pagado no reduce el siguiente importe
  Dado u1 sin bono; hoy ya tiene un préstamo FINALIZADO con importeCent=100 y recargoCent=500 (el recargo no cuenta para el tope); P-003 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 10:50
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 11:00 (10 min; tarifa 200)
  Entonces responde 200 con importeCent=200; recargoCent=0; totalCent=200
  Origen: B-29

## [US-47] Bloquear reservar y desbloquear durante 7 días tras dos excesos
Épica: E3 | Cubre: E3-R5 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: D-050, D-072, D-104
Como GESTOR de la flota quiero que quien acumula dos excesos no pueda reservar ni desbloquear durante 7 días para que devuelvan a tiempo.

Escenario: [US-47] CA1 [E3-R5] u3 bloqueada no puede desbloquear B-002
  Dado u3 con excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00; B-002 DISPONIBLE en ST-01; bloqueada hasta 2026-11-27 12:00
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-25 10:00
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-30

Escenario: [US-47] CA2 [E3-R5] u3 bloqueada no puede reservar B-002
  Dado u3 con excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00; B-002 DISPONIBLE en ST-01
  Cuando u3 hace POST /api/vehiculos/B-002/reservar con X-Reloj 2026-11-25 10:00
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-31

Escenario: [US-47] CA3 [E3-R5] u3 sigue bloqueada un segundo antes del fin
  Dado u3 con excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00; B-002 DISPONIBLE en ST-01
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 11:59:59
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-32

Escenario: [US-47] CA4 [E3-R5] u3 desbloquea B-002 al terminar el bloqueo
  Dado u3 con excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00; B-002 DISPONIBLE en ST-01
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-11-27 12:00:00
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-33

Escenario: [US-47] CA5 [E3-R5] u1 sigue bloqueada un segundo antes de 2026-12-08 13:30
  Dado u1 con excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30; B-002 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:29:59
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-35

Escenario: [US-47] CA6 [E3-R5] u1 desbloquea B-002 en el fin exacto del bloqueo
  Dado u1 con excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30; B-002 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-08 13:30:00 (fin del bloqueo exclusivo)
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-65

## [US-48] Bloquear al usuario cuando devuelve su segundo exceso en 30 días
Épica: E3 | Cubre: E3-R5 | Estimación: M | Depende de: prestamos | Change: e3-tarifas | Capacidad: tarifas | Estado-CR: -
Decisiones: D-104
Como GESTOR de la flota quiero que el bloqueo nazca al devolver el segundo exceso dentro de 30 días, y no antes, para penalizar solo viajes terminados.

Escenario: [US-48] CA1 [E3-R5] u1 devuelve su segundo exceso en 11 días y queda bloqueada
  Dado u1 con un exceso devuelto el 2026-11-20 12:00; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30 (260 min, segundo exceso en 11 días)
  Entonces responde 200 con excedido=true y u1 bloqueada hasta 2026-12-08 13:30
  Origen: B-34

Escenario: [US-48] CA2 [E3-R5] u1 con un único exceso puede desbloquear
  Dado u1 con un único exceso devuelto el 2026-12-01 13:30; B-002 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-36

Escenario: [US-48] CA3 [E3-R5] u1 con excesos separados 61 días puede desbloquear
  Dado u1 con excesos devueltos el 2026-10-01 12:00 y el 2026-12-01 13:30 (61 días entre ambos, fuera de la ventana); B-002 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear con X-Reloj 2026-12-01 14:00
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-37

Escenario: [US-48] CA4 [E3-R5] el mantenimiento marca el exceso sin bloquear
  Dado u1 con un exceso devuelto el 2026-11-20 12:00; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10
  Cuando se hace POST /api/mantenimiento/ejecutar con X-Reloj 2026-12-01 13:30 (260 min, el viaje sigue en curso)
  Entonces responde 200 con prestamosExcedidos=1 y el préstamo sigue EN_CURSO con excedido=true
  Origen: B-59

Escenario: [US-48] CA5 [E3-R5] u1 devuelve un préstamo ya marcado y queda bloqueada
  Dado u1 con un exceso devuelto el 2026-11-20 12:00; B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10 marcado excedido por mantenimiento a las 13:30; sin otros cargos hoy
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 14:00 (290 min)
  Entonces responde 200 con minutos=290; excedido=true; importeCent=600; recargoCent=500; totalCent=1100; u1 bloqueada hasta 2026-12-08 14:00
  Origen: B-61

Escenario: [US-48] CA6 [E3-R5] u1 sin bloqueo con exceso previo a exactamente 720 h
  Dado u1 con un exceso devuelto el 2026-11-01 13:30:00 (exactamente 720 h antes); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
  Entonces responde 200 con excedido=true y u1 sin bloqueo
  Origen: B-62

Escenario: [US-48] CA7 [E3-R5] u1 bloqueada con exceso previo a 719 h 59 min 59 s
  Dado u1 con un exceso devuelto el 2026-11-01 13:30:01 (719 h 59 min 59 s antes); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-01 09:10
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-01 13:30:00 (260 min)
  Entonces responde 200 con excedido=true y u1 bloqueada hasta 2026-12-08 13:30
  Origen: B-63

Escenario: [US-48] CA8 [E3-R5] u3 con bloqueo ya terminado se bloquea de nuevo en el tercer exceso
  Dado u3 con excesos devueltos el 2026-11-02 12:00 y el 2026-11-20 12:00 (bloqueo ya terminado el 2026-11-27 12:00); B-001 EN_USO, préstamo EN_CURSO iniciado 2026-12-05 09:10
  Cuando u3 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} con X-Reloj 2026-12-05 13:30 (260 min, tercer exceso a 15 días del segundo)
  Entonces responde 200 con excedido=true y u3 bloqueada hasta 2026-12-12 13:30
  Origen: B-64

## [US-50] Contratar un bono de 30 días desde una fecha permitida
Épica: E3 | Cubre: E3-R6 | Estimación: M | Depende de: nucleo | Change: e3-bonos | Capacidad: tarifas | Estado-CR: -
Decisiones: D-105
Como USUARIO quiero contratar un bono que empiece hoy o más adelante y dure 30 días para pagar menos en mis viajes.

Escenario: [US-50] CA1 [E3-R6] u1 contrata PLUS desde 2026-12-01
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01}
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-01; hasta=2026-12-30
  Origen: B-38

Escenario: [US-50] CA2 [E3-R6] u1 contrata PLUS desde 2026-12-02
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-02}
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-02; hasta=2026-12-31
  Origen: B-39

Escenario: [US-50] CA3 [E3-R6] u1 contrata PLUS desde 2026-12-15 y acaba en 2027
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-15}
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-15; hasta=2027-01-13
  Origen: B-40

Escenario: [US-50] CA4 [E3-R6] u1 no puede contratar con desde anterior a hoy
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30}
  Entonces responde 422 con code FECHA_NO_PERMITIDA y u1 sigue sin bono
  Origen: B-41

Escenario: [US-50] CA5 [E3-R6] u1 contrata con desde igual a hoy a las 23:59
  Dado u1 sin bono; reloj 2026-12-01 23:59
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 23:59 (desde = hoy a cualquier hora)
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-01; hasta=2026-12-30
  Origen: B-73

Escenario: [US-50] CA6 [E3-R6] u1 contrata con desde igual a hoy a las 00:00
  Dado u1 sin bono; reloj 2026-12-01 00:00
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 00:00
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-01; hasta=2026-12-30
  Origen: B-74

Escenario: [US-50] CA7 [E3-R6] u1 no puede contratar con desde de ayer tras el cambio de día
  Dado u1 sin bono; reloj 2026-12-02 00:00 (cambio de día natural en Europe/Madrid)
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-02 00:00
  Entonces responde 422 con code FECHA_NO_PERMITIDA y u1 sigue sin bono
  Origen: B-75

## [US-51] Rechazar un bono con tipo o fecha mal formados
Épica: E3 | Cubre: E3-R6 | Estimación: M | Depende de: nucleo | Change: e3-bonos | Capacidad: tarifas | Estado-CR: -
Decisiones: D-105, D-108
Como USUARIO quiero un error claro si el tipo o la fecha del bono son inválidos para corregir la petición.

Escenario: [US-51] CA1 [E3-R6] u1 no contrata con tipo BONO_PLUS
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: BONO_PLUS, desde: 2026-12-01} (el valor de tipo es BASICO o PLUS)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-66

Escenario: [US-51] CA2 [E3-R6] u1 no contrata con tipo ANUAL
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-12-01} (tipo desconocido)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-67

Escenario: [US-51] CA3 [E3-R6] u1 no contrata sin tipo
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {desde: 2026-12-01} (tipo ausente)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-68

Escenario: [US-51] CA4 [E3-R6] u1 no contrata sin desde
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS} (desde ausente)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-69

Escenario: [US-51] CA5 [E3-R6] u1 no contrata con fecha 01/12/2026
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 01/12/2026} (formato distinto de YYYY-MM-DD)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-70

Escenario: [US-51] CA6 [E3-R6] u1 no contrata con fecha inexistente 2026-02-30
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-02-30} (fecha inexistente)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-71

Escenario: [US-51] CA7 [E3-R6] gana PARAMETRO_INVALIDO sobre FECHA_NO_PERMITIDA
  Dado u1 sin bono
  Cuando u1 hace POST /api/usuarios/u1/bonos {desde: 2026-11-30} con X-Usuario u1 (titular; tipo ausente y desde anterior a hoy: gana PARAMETRO_INVALIDO)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-72

Escenario: [US-51] CA8 [E3-R6] gana PARAMETRO_INVALIDO sobre solape y fecha pasada
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u2 (titular; tipo desconocido, desde anterior a hoy y solapado a la vez: gana PARAMETRO_INVALIDO)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-102

## [US-52] Impedir dos bonos solapados
Épica: E3 | Cubre: E3-R7 | Estimación: M | Depende de: nucleo | Change: e3-bonos | Capacidad: tarifas | Estado-CR: -
Decisiones: D-105, D-108
Como USUARIO quiero contratar un bono nuevo solo cuando no coincide con otro mío para no pagar dos veces el mismo periodo.

Escenario: [US-52] CA1 [E3-R7] u2 no contrata BASICO desde 2026-12-10 con PLUS vigente
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10}
  Entonces responde 409 con code BONO_YA_ACTIVO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-42

Escenario: [US-52] CA2 [E3-R7] u2 no contrata BASICO desde el último día del bono vigente
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-14} (último día del bono vigente, hasta incluido)
  Entonces responde 409 con code BONO_YA_ACTIVO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-43

Escenario: [US-52] CA3 [E3-R7] u2 contrata BASICO desde el día siguiente al fin del bono
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} (día siguiente, sin solape)
  Entonces responde 201 con bono tipo=BASICO; desde=2026-12-15; hasta=2027-01-13
  Origen: B-44

Escenario: [US-52] CA4 [E3-R7] u3 contrata PLUS con el BONO_BASICO caducado
  Dado u3 BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado)
  Cuando u3 hace POST /api/usuarios/u3/bonos {tipo: PLUS, desde: 2026-12-01}
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-01; hasta=2026-12-30
  Origen: B-45

Escenario: [US-52] CA5 [E3-R7] u1 no contrata si su periodo solapa con un bono futuro
  Dado u1 con BONO_PLUS contratado del 2026-12-20 al 2027-01-18 (aún no vigente)
  Cuando u1 hace POST /api/usuarios/u1/bonos {tipo: BASICO, desde: 2026-12-01} (hasta 2026-12-30 solapa con el existente)
  Entonces responde 409 con code BONO_YA_ACTIVO y u1 sigue con un único bono PLUS del 2026-12-20 al 2027-01-18
  Origen: B-46

Escenario: [US-52] CA6 [E3-R7] gana FECHA_NO_PERMITIDA sobre BONO_YA_ACTIVO
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u2 (titular; desde anterior a hoy y solapado: gana FECHA_NO_PERMITIDA)
  Entonces responde 422 con code FECHA_NO_PERMITIDA y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-76

Escenario: [US-52] CA7 [E3-R7] gana PARAMETRO_INVALIDO sobre BONO_YA_ACTIVO
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-10} con X-Usuario u2 (titular; tipo desconocido y solapado: gana PARAMETRO_INVALIDO)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-77

## [US-53] Consultar Mi cuenta solo siendo el titular
Épica: E3 | Cubre: E3-R8 | Estimación: M | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-106
Como USUARIO quiero ver mi propia cuenta y que nadie más pueda verla para proteger mis datos.

Escenario: [US-53] CA1 [E3-R8] u1 no ve la cuenta de u2
  Dado u2 existe
  Cuando u1 hace GET /api/usuarios/u2/cuenta con X-Usuario u1
  Entonces responde 409 con code NO_ES_TITULAR
  Origen: B-48

Escenario: [US-53] CA2 [E3-R8] el operario u4 no ve la cuenta de u1
  Dado u1 existe; u4 es OPERARIO
  Cuando u4 hace GET /api/usuarios/u1/cuenta con X-Usuario u4
  Entonces responde 409 con code NO_ES_TITULAR
  Origen: B-49

Escenario: [US-53] CA3 [E3-R8] u1 ve su propia cuenta
  Dado u1 sin bono
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1
  Entonces responde 200
  Origen: B-50

Escenario: [US-53] CA4 [E3-R8] la cuenta sin X-Usuario es inválida
  Dado u1 existe
  Cuando se hace GET /api/usuarios/u1/cuenta sin X-Usuario
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-78

Escenario: [US-53] CA5 [E3-R8] la cuenta con X-Usuario u9 es inválida
  Dado u1 existe
  Cuando se hace GET /api/usuarios/u1/cuenta con X-Usuario u9 (fuera de u1 a u5)
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-79

Escenario: [US-53] CA6 [E3-R8] u1 consulta la cuenta de u9 que no existe
  Dado u9 no existe
  Cuando u1 hace GET /api/usuarios/u9/cuenta con X-Usuario u1
  Entonces responde 409 con code NO_ES_TITULAR
  Origen: B-80

Escenario: [US-53] CA7 [E3-R8] el gestor u5 ve su propia cuenta
  Dado u5 es GESTOR
  Cuando u5 hace GET /api/usuarios/u5/cuenta con X-Usuario u5
  Entonces responde 200
  Origen: B-83

## [US-54] Contratar un bono solo para uno mismo
Épica: E3 | Cubre: E3-R8 | Estimación: M | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-106, D-108
Como USUARIO quiero que solo yo pueda contratar mi bono, con cualquier rol, para que nadie lo haga por mí.

Escenario: [US-54] CA1 [E3-R8] u1 no contrata un bono a u2
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u1
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS
  Origen: B-47

Escenario: [US-54] CA2 [E3-R8] contratar sin X-Usuario es inválido
  Dado u1 sin bono
  Cuando se hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} sin X-Usuario
  Entonces responde 422 con code PARAMETRO_INVALIDO y u1 sigue sin bono
  Origen: B-81

Escenario: [US-54] CA3 [E3-R8] el operario u4 contrata su propio bono
  Dado u4 es OPERARIO y no tiene bono
  Cuando u4 hace POST /api/usuarios/u4/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u4
  Entonces responde 201 con bono tipo=PLUS; desde=2026-12-01; hasta=2026-12-30
  Origen: B-82

Escenario: [US-54] CA4 [E3-R8] el gestor u5 no contrata un bono a u1
  Dado u1 sin bono; u5 es GESTOR
  Cuando u5 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u5
  Entonces responde 409 con code NO_ES_TITULAR y u1 sigue sin bono
  Origen: B-84

Escenario: [US-54] CA5 [E3-R8] u1 contrata un bono a u9 que no existe
  Dado u9 no existe
  Cuando u1 hace POST /api/usuarios/u9/bonos {tipo: PLUS, desde: 2026-12-01} con X-Usuario u1
  Entonces responde 409 con code NO_ES_TITULAR
  Origen: B-96

Escenario: [US-54] CA6 [E3-R8] la cabecera se valida antes que NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando se hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} sin X-Usuario (la cabecera se valida antes que NO_ES_TITULAR)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-99

Escenario: [US-54] CA7 [E3-R8] contratar con X-Usuario u9 es inválido
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando se hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u9 (fuera de u1 a u5)
  Entonces responde 422 con code PARAMETRO_INVALIDO y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-100

Escenario: [US-54] CA8 [E3-R8] u2 titular contrata BASICO con cuerpo válido
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u2 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Usuario u2 (titular, cuerpo válido)
  Entonces responde 201 con bono tipo=BASICO; desde=2026-12-15; hasta=2027-01-13
  Origen: B-101

## [US-55] Priorizar NO_ES_TITULAR sobre un cuerpo de bono inválido
Épica: E3 | Cubre: E3-R8 | Estimación: M | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-106, D-108
Como USUARIO quiero que, si no soy el titular, se me diga eso antes que cualquier error del cuerpo para no averiguar datos de otra cuenta.

Escenario: [US-55] CA1 [E3-R8] u1 con tipo ANUAL sobre la cuenta de u2 recibe NO_ES_TITULAR
  Dado u1 sin bono; u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-15} con X-Usuario u1 (tipo desconocido: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-89

Escenario: [US-55] CA2 [E3-R8] u1 sin tipo sobre la cuenta de u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {desde: 2026-12-15} con X-Usuario u1 (tipo ausente: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-90

Escenario: [US-55] CA3 [E3-R8] u1 sin desde sobre la cuenta de u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO} con X-Usuario u1 (desde ausente: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-91

Escenario: [US-55] CA4 [E3-R8] u1 con fecha 15/12/2026 sobre la cuenta de u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 15/12/2026} con X-Usuario u1 (formato de fecha inválido: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-92

Escenario: [US-55] CA5 [E3-R8] u1 con fecha 2026-02-30 sobre la cuenta de u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-02-30} con X-Usuario u1 (fecha inexistente: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-93

## [US-56] Priorizar NO_ES_TITULAR sobre fecha pasada, solape y todo inválido
Épica: E3 | Cubre: E3-R8 | Estimación: S | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-106, D-108
Como USUARIO quiero que NO_ES_TITULAR gane también frente a los errores de fecha y de solape para que el orden de validación sea único.

Escenario: [US-56] CA1 [E3-R8] u1 con desde anterior a hoy sobre u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u1 (desde anterior a hoy: gana NO_ES_TITULAR frente a FECHA_NO_PERMITIDA)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-94

Escenario: [US-56] CA2 [E3-R8] u1 con periodo solapado sobre u2 recibe NO_ES_TITULAR
  Dado u2 BONO_PLUS del 2026-11-15 al 2026-12-14
  Cuando u1 hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10} con X-Usuario u1 (solapado: gana NO_ES_TITULAR frente a BONO_YA_ACTIVO)
  Entonces responde 409 con code NO_ES_TITULAR y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
  Origen: B-95

Escenario: [US-56] CA3 [E3-R8] el gestor u5 con todo inválido recibe NO_ES_TITULAR
  Dado u1 sin bono; u5 es GESTOR
  Cuando u5 hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u5 (todo inválido: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u1 sigue sin bono
  Origen: B-97

Escenario: [US-56] CA4 [E3-R8] el operario u4 con desde anterior a hoy recibe NO_ES_TITULAR
  Dado u1 sin bono; u4 es OPERARIO
  Cuando u4 hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30} con X-Usuario u4 (desde anterior a hoy: gana NO_ES_TITULAR)
  Entonces responde 409 con code NO_ES_TITULAR y u1 sigue sin bono
  Origen: B-98

## [US-57] Ver el total pagado hoy en Mi cuenta
Épica: E3 | Cubre: E3-R9 | Estimación: M | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-107
Como USUARIO quiero ver cuánto he pagado hoy, recargos incluidos, para saber cuánto me falta hasta el tope.

Escenario: [US-57] CA1 [E3-R9] u1 ve 300 pagados con dos préstamos de 100 y 200
  Dado u1 sin bloqueo; hoy (2026-12-01) tiene dos préstamos FINALIZADO con importeCent=100 y importeCent=200
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1
  Entonces responde 200 con total pagado hoy=300
  Origen: B-53

Escenario: [US-57] CA2 [E3-R9] u1 sin préstamos hoy ve 0 pagados y sin bloqueo
  Dado u1 sin bloqueo y sin préstamos hoy
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1
  Entonces responde 200 con total pagado hoy=0 y sin bloqueo
  Origen: B-54

Escenario: [US-57] CA3 [E3-R9] u1 ve 1100 pagados con importe 600 y recargo 500
  Dado u1 sin bloqueo; hoy (2026-12-01) tiene un préstamo FINALIZADO con importeCent=600 y recargoCent=500
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1
  Entonces responde 200 con total pagado hoy=1100
  Origen: B-85

Escenario: [US-57] CA4 [E3-R9] u1 no suma lo pagado ayer
  Dado u1 sin bloqueo; u1 pagó totalCent=400 el 2026-11-30 (devuelto 23:50) y tiene un préstamo FINALIZADO hoy con importeCent=100
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 10:00
  Entonces responde 200 con total pagado hoy=100
  Origen: B-86

## [US-58] Ver el bloqueo vigente en Mi cuenta
Épica: E3 | Cubre: E3-R9, E3-R5 | Estimación: M | Depende de: e3-bonos, e3-tarifas | Change: e3-cuenta | Capacidad: tarifas | Estado-CR: -
Decisiones: D-050, D-072, D-104, D-107
Como USUARIO quiero ver si estoy bloqueada y hasta cuándo para saber cuándo podré volver a reservar.

Escenario: [US-58] CA1 [E3-R9] u3 ve su bloqueo con fin 2026-11-27 12:00
  Dado u3 con excesos el 2026-11-02 12:00 y el 2026-11-20 12:00
  Cuando u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-25 10:00
  Entonces responde 200 y muestra bloqueo con fin 2026-11-27 12:00
  Origen: B-51

Escenario: [US-58] CA2 [E3-R9] u3 no ve bloqueo en el instante de fin
  Dado u3 con excesos el 2026-11-02 12:00 y el 2026-11-20 12:00
  Cuando u3 hace GET /api/usuarios/u3/cuenta con X-Usuario u3 y X-Reloj 2026-11-27 12:00:00
  Entonces responde 200 y no muestra bloqueo
  Origen: B-52

Escenario: [US-58] CA3 [E3-R9] u1 ve su bloqueo con fin 2026-12-08 13:30
  Dado u1 con excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-02 10:00
  Entonces responde 200 y muestra bloqueo con fin 2026-12-08 13:30
  Origen: B-87

Escenario: [US-58] CA4 [E3-R9] u1 no ve bloqueo en 2026-12-08 13:30:00
  Dado u1 con excesos devueltos el 2026-11-20 12:00 y el 2026-12-01 13:30
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-08 13:30:00
  Entonces responde 200 y no muestra bloqueo
  Origen: B-88

Escenario: [US-58] CA5 [E3-R5] u1 con un exceso marcado por mantenimiento no ve bloqueo
  Dado u1 con un exceso devuelto el 2026-11-20 12:00; préstamo EN_CURSO de u1 marcado excedido por mantenimiento a las 2026-12-01 13:30, aún sin devolver
  Cuando u1 hace GET /api/usuarios/u1/cuenta con X-Usuario u1 y X-Reloj 2026-12-01 13:35
  Entonces responde 200 y no muestra bloqueo
  Origen: B-60

## Pendiente

- No hay e3-web: los requisitos de E3 no tienen filas de pantalla (por decisión de plan no se añade). Si la épica tuviera wireframe, habría que añadir las historias web después.
- B-60 (E3-R5) consulta GET /api/usuarios/u1/cuenta, que construye e3-cuenta; se ha colocado en US-58 (change e3-cuenta) y no en e3-tarifas, para que e3-tarifas no dependa de e3-cuenta.
- Decisión de plan: e3-tarifas lleva 9 historias (US-40 a US-48) y e3-cuenta 6 (US-53 a US-58), por encima de las 3 historias por change; lo decidió la persona por tiempo.
- Ola 1: e3-tarifas y e3-bonos. Ola 2: e3-cuenta (depende de e3-bonos y e3-tarifas).
- US-49 y US-50 en la numeración: US-49 no se usa; los changes de bonos empiezan en US-50 y e3-cuenta en US-53.

## Cobertura

| fila de requisitos | historia, escenario |
|---|---|
| B-01 | US-40 CA1 |
| B-02 | US-40 CA2 |
| B-03 | US-40 CA3 |
| B-04 | US-40 CA4 |
| B-05 | US-40 CA5 |
| B-06 | US-41 CA1 |
| B-55 | US-41 CA2 |
| B-56 | US-40 CA6 |
| B-57 | US-41 CA3 |
| B-58 | US-41 CA4 |
| B-07 | US-42 CA1 |
| B-08 | US-42 CA2 |
| B-09 | US-42 CA3 |
| B-10 | US-42 CA4 |
| B-11 | US-42 CA5 |
| B-12 | US-42 CA6 |
| B-13 | US-42 CA7 |
| B-14 | US-43 CA1 |
| B-15 | US-43 CA2 |
| B-16 | US-43 CA3 |
| B-17 | US-43 CA4 |
| B-18 | US-43 CA5 |
| B-19 | US-43 CA6 |
| B-20 | US-44 CA1 |
| B-21 | US-44 CA2 |
| B-22 | US-44 CA3 |
| B-23 | US-44 CA4 |
| B-24 | US-44 CA5 |
| B-103 | US-45 CA1 |
| B-104 | US-45 CA2 |
| B-105 | US-45 CA3 |
| B-106 | US-45 CA4 |
| B-107 | US-45 CA5 |
| B-108 | US-45 CA6 |
| B-109 | US-45 CA7 |
| B-25 | US-46 CA1 |
| B-26 | US-46 CA2 |
| B-27 | US-46 CA3 |
| B-28 | US-46 CA4 |
| B-29 | US-46 CA5 |
| B-30 | US-47 CA1 |
| B-31 | US-47 CA2 |
| B-32 | US-47 CA3 |
| B-33 | US-47 CA4 |
| B-35 | US-47 CA5 |
| B-65 | US-47 CA6 |
| B-34 | US-48 CA1 |
| B-36 | US-48 CA2 |
| B-37 | US-48 CA3 |
| B-59 | US-48 CA4 |
| B-61 | US-48 CA5 |
| B-62 | US-48 CA6 |
| B-63 | US-48 CA7 |
| B-64 | US-48 CA8 |
| B-60 | US-58 CA5 |
| B-38 | US-50 CA1 |
| B-39 | US-50 CA2 |
| B-40 | US-50 CA3 |
| B-41 | US-50 CA4 |
| B-73 | US-50 CA5 |
| B-74 | US-50 CA6 |
| B-75 | US-50 CA7 |
| B-66 | US-51 CA1 |
| B-67 | US-51 CA2 |
| B-68 | US-51 CA3 |
| B-69 | US-51 CA4 |
| B-70 | US-51 CA5 |
| B-71 | US-51 CA6 |
| B-72 | US-51 CA7 |
| B-102 | US-51 CA8 |
| B-42 | US-52 CA1 |
| B-43 | US-52 CA2 |
| B-44 | US-52 CA3 |
| B-45 | US-52 CA4 |
| B-46 | US-52 CA5 |
| B-76 | US-52 CA6 |
| B-77 | US-52 CA7 |
| B-48 | US-53 CA1 |
| B-49 | US-53 CA2 |
| B-50 | US-53 CA3 |
| B-78 | US-53 CA4 |
| B-79 | US-53 CA5 |
| B-80 | US-53 CA6 |
| B-83 | US-53 CA7 |
| B-47 | US-54 CA1 |
| B-81 | US-54 CA2 |
| B-82 | US-54 CA3 |
| B-84 | US-54 CA4 |
| B-96 | US-54 CA5 |
| B-99 | US-54 CA6 |
| B-100 | US-54 CA7 |
| B-101 | US-54 CA8 |
| B-89 | US-55 CA1 |
| B-90 | US-55 CA2 |
| B-91 | US-55 CA3 |
| B-92 | US-55 CA4 |
| B-93 | US-55 CA5 |
| B-94 | US-56 CA1 |
| B-95 | US-56 CA2 |
| B-97 | US-56 CA3 |
| B-98 | US-56 CA4 |
| B-53 | US-57 CA1 |
| B-54 | US-57 CA2 |
| B-85 | US-57 CA3 |
| B-86 | US-57 CA4 |
| B-51 | US-58 CA1 |
| B-52 | US-58 CA2 |
| B-87 | US-58 CA3 |
| B-88 | US-58 CA4 |
