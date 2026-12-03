# Historias E1

## [US-1] Consultar estaciones activas y su ficha
Épica: E1 | Cubre: E1-R1 | Estimación: M | Depende de: - | Change: e1-estaciones | Capacidad: estaciones | Estado-CR: -
Decisiones: D-003, D-033
Como USUARIO quiero ver la lista de estaciones activas y la ficha de cada una para saber dónde puedo coger o dejar un vehículo.

Escenario: [US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/estaciones
  Entonces responde 200 con total=8; ST-09 ausente; ST-01 bicisDisponibles=10; ST-01 patinetesDisponibles=4; ST-01 docksLibres=2; ST-01 semaforo=NORMAL
  Origen: B-01

Escenario: [US-1] CA2 [E1-R1] u1 consulta ST-09 inactiva y da NO_ENCONTRADO
  Dado ST-09 con activa=false
  Cuando u1 hace GET /api/estaciones/ST-09
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-02

Escenario: [US-1] CA3 [E1-R1] u1 consulta ST-99 inexistente y da NO_ENCONTRADO
  Dado que no existe ST-99
  Cuando u1 hace GET /api/estaciones/ST-99
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-03

Escenario: [US-1] CA4 [E1-R1] u1 ve la ficha de ST-01 con 14 vehículos
  Dado ST-01 activa=true con 14 vehículos
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con vehiculos=14 (B-001 a B-010; P-001 a P-004)
  Origen: B-04

Escenario: [US-1] CA5 [E1-R1] u1 no ve B-001 en la lista si su estación ST-09 está inactiva
  Dado B-001 DISPONIBLE asignado a ST-09 (activa=false); resto de la semilla igual
  Cuando u1 hace GET /api/vehiculos
  Entonces responde 200 con B-001 ausente; total=79
  Origen: B-05

Escenario: [US-1] CA6 [E1-R1] u1 busca vehículos de ST-09 inactiva y da NO_ENCONTRADO
  Dado ST-09 con activa=false
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-09
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-06

Escenario: [US-1] CA7 [E1-R1] u1 lista 7 estaciones cuando ST-01 pasa a inactiva
  Dado ST-01 pasa a activa=false; resto de la semilla igual
  Cuando u1 hace GET /api/estaciones
  Entonces responde 200 con total=7; ST-01 ausente; ST-09 ausente
  Origen: B-07

## [US-2] Ver los docks libres de una estación
Épica: E1 | Cubre: E1-R2 | Estimación: M | Depende de: - | Change: e1-estaciones | Capacidad: estaciones | Estado-CR: -
Decisiones: D-007, D-032, D-034
Como USUARIO quiero ver cuántos docks libres tiene una estación para saber si podré dejar mi vehículo.

Escenario: [US-2] CA1 [E1-R2] u1 ve 2 docks libres en ST-01 en la semilla
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con docksLibres=2 (16 - 14)
  Origen: B-08

Escenario: [US-2] CA2 [E1-R2] u1 ve 9 docks libres en ST-08 con B-060 AVERIADO
  Dado B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes)
  Cuando u1 hace GET /api/estaciones/ST-08
  Entonces responde 200 con docksLibres=9 (16 - 7); bicisDisponibles=4; patinetesDisponibles=2
  Origen: B-09

Escenario: [US-2] CA3 [E1-R2] u1 ve 6 docks libres en ST-07 en la semilla
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/estaciones/ST-07
  Entonces responde 200 con docksLibres=6 (12 - 6)
  Origen: B-10

Escenario: [US-2] CA4 [E1-R2] u1 ve B-001 RESERVADO ocupando dock en ST-01
  Dado B-001 RESERVADO por u1 en ST-01
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con docksLibres=2; bicisDisponibles=9
  Origen: B-11

Escenario: [US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO
  Dado B-001 EN_USO con estacionId=null; ST-01 tiene 13 vehículos presentes
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con docksLibres=3 (16 - 13); bicisDisponibles=9
  Origen: B-12

Escenario: [US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos
  Dado ST-01 (capacidad 16) con 16 vehículos presentes (2 añadidos con la db del arnés dentro del test)
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con docksLibres=0 (16 - 16)
  Origen: B-13

Escenario: [US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO
  Dado ST-01 con los 4 patinetes EN_USO
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con docksLibres=6; patinetesDisponibles=0; bicisDisponibles=10
  Origen: B-14

## [US-3] Ver vehículos disponibles por tipo en una estación
Épica: E1 | Cubre: E1-R3 | Estimación: M | Depende de: - | Change: e1-estaciones | Capacidad: estaciones | Estado-CR: -
Decisiones: D-008
Como USUARIO quiero ver cuántas bicis y patinetes disponibles hay en una estación para elegir adónde ir.

Escenario: [US-3] CA1 [E1-R3] u1 ve ST-08 con B-060 AVERIADO sin contarla
  Dado B-060 AVERIADO en ST-08
  Cuando u1 hace GET /api/estaciones/ST-08
  Entonces responde 200 con bicisDisponibles=4; patinetesDisponibles=2
  Origen: B-15

Escenario: [US-3] CA2 [E1-R3] u1 ve P-018 con batería 19 contado en ST-07
  Dado P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
  Cuando u1 hace GET /api/estaciones/ST-07
  Entonces responde 200 con patinetesDisponibles=1; bicisDisponibles=5
  Origen: B-16

Escenario: [US-3] CA3 [E1-R3] u1 ve P-001 RESERVADO sin contarlo en ST-01
  Dado P-001 RESERVADO en ST-01
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con patinetesDisponibles=3; docksLibres=2
  Origen: B-17

Escenario: [US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01
  Dado P-001 AVERIADO en ST-01
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con patinetesDisponibles=3; docksLibres=2
  Origen: B-18

Escenario: [US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre
  Dado P-001 EN_USO con estacionId=null
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con patinetesDisponibles=3; docksLibres=3
  Origen: B-19

## [US-4] Ver el semáforo de ocupación de una estación
Épica: E1 | Cubre: E1-R4 | Estimación: M | Depende de: e1-estaciones, e1-busqueda | Change: e1-derivados | Capacidad: estaciones | Estado-CR: -
Decisiones: D-030
Como USUARIO quiero ver el semáforo VACIA, NORMAL o LLENA de una estación para decidir de un vistazo si me conviene.

Escenario: [US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla
  Dado la semilla E1 sin cambios (ST-01: 14 DISPONIBLES, docksLibres=2)
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con semaforo=NORMAL
  Origen: B-20

Escenario: [US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO
  Dado los 8 vehículos de ST-05 EN_USO
  Cuando u1 hace GET /api/estaciones/ST-05
  Entonces responde 200 con semaforo=VACIA; docksLibres=12; bicisDisponibles=0; patinetesDisponibles=0
  Origen: B-21

Escenario: [US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES
  Dado ST-07: P-018 RESERVADO y B-051 a B-055 AVERIADOS (ningún DISPONIBLE)
  Cuando u1 hace GET /api/estaciones/ST-07
  Entonces responde 200 con semaforo=VACIA; docksLibres=6
  Origen: B-22

Escenario: [US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE
  Dado ST-07 con B-052 a B-055 y P-018 EN_USO y B-051 DISPONIBLE
  Cuando u1 hace GET /api/estaciones/ST-07
  Entonces responde 200 con semaforo=NORMAL; bicisDisponibles=1; patinetesDisponibles=0; docksLibres=11
  Origen: B-23

Escenario: [US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes
  Dado ST-01 (capacidad 16) con 16 vehículos presentes, 14 DISPONIBLES (2 añadidos con la db del arnés dentro del test)
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con semaforo=LLENA; docksLibres=0
  Origen: B-24

Escenario: [US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre
  Dado ST-01 (capacidad 16) con 15 vehículos presentes, DISPONIBLES (docksLibres=1)
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con semaforo=NORMAL; docksLibres=1
  Origen: B-25

Escenario: [US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES
  Dado ST-08 (capacidad 16) con 16 vehículos presentes, todos RESERVADO o AVERIADO (ninguno DISPONIBLE)
  Cuando u1 hace GET /api/estaciones/ST-08
  Entonces responde 200 con semaforo=LLENA; docksLibres=0; bicisDisponibles=0; patinetesDisponibles=0
  Origen: B-26

## [US-5] Buscar vehículos por tipo y estación
Épica: E1 | Cubre: E1-R5 | Estimación: M | Depende de: - | Change: e1-busqueda | Capacidad: estaciones | Estado-CR: -
Decisiones: D-009, D-034
Como USUARIO quiero buscar vehículos por tipo y por estación para encontrar el que me interesa.

Escenario: [US-5] CA1 [E1-R5] u1 lista 80 vehículos incluido B-060 AVERIADO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos
  Entonces responde 200 con total=80; incluye B-060 AVERIADO
  Origen: B-29

Escenario: [US-5] CA2 [E1-R5] u1 filtra 60 bicis por tipo BICI
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=BICI
  Entonces responde 200 con total=60; ids=B-001 a B-060
  Origen: B-30

Escenario: [US-5] CA3 [E1-R5] u1 filtra 20 patinetes por tipo PATINETE
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE
  Entonces responde 200 con total=20; ids=P-001 a P-020
  Origen: B-31

Escenario: [US-5] CA4 [E1-R5] u1 filtra 6 vehículos de ST-07
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-07
  Entonces responde 200 con total=6; ids=B-051 a B-055 y P-018
  Origen: B-32

Escenario: [US-5] CA5 [E1-R5] u1 busca en ST-99 inexistente y da NO_ENCONTRADO
  Dado que no existe ST-99
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-99
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-53

Escenario: [US-5] CA6 [E1-R5] u1 combina tipo, estación y batería 90 en ST-01
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-01&bateriaMin=90
  Entonces responde 200 con total=3; ids=P-001, P-002, P-003; P-004 (batería 88) ausente
  Origen: B-48

Escenario: [US-5] CA7 [E1-R5] u1 no encuentra patinetes con batería 20 en ST-07
  Dado la semilla E1 sin cambios (P-018 en ST-07 con batería 19)
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07&bateriaMin=20
  Entonces responde 200 con total=0; lista vacía
  Origen: B-56

## [US-6] Buscar solo vehículos disponibles
Épica: E1 | Cubre: E1-R5 | Estimación: M | Depende de: - | Change: e1-busqueda | Capacidad: estaciones | Estado-CR: -
Decisiones: D-009, D-034
Como USUARIO quiero filtrar por soloDisponibles para no ver vehículos que no puedo usar.

Escenario: [US-6] CA1 [E1-R5] u1 excluye B-060 AVERIADO con soloDisponibles=true
  Dado B-060 AVERIADO
  Cuando u1 hace GET /api/vehiculos?soloDisponibles=true
  Entonces responde 200 con total=79; B-060 ausente
  Origen: B-33

Escenario: [US-6] CA2 [E1-R5] u1 incluye B-060 AVERIADO con soloDisponibles=false
  Dado B-060 AVERIADO
  Cuando u1 hace GET /api/vehiculos?soloDisponibles=false
  Entonces responde 200 con total=80; B-060 presente
  Origen: B-34

Escenario: [US-6] CA3 [E1-R5] u1 excluye P-002 RESERVADO con soloDisponibles=true
  Dado P-002 RESERVADO
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&soloDisponibles=true
  Entonces responde 200 con total=19; P-002 ausente
  Origen: B-35

Escenario: [US-6] CA4 [E1-R5] u1 incluye P-002 RESERVADO sin soloDisponibles
  Dado P-002 RESERVADO
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE
  Entonces responde 200 con total=20; P-002 presente
  Origen: B-36

Escenario: [US-6] CA5 [E1-R5] u1 no ve P-001 EN_USO sin estación
  Dado P-001 EN_USO con estacionId=null
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE
  Entonces responde 200 con total=19; P-001 ausente
  Origen: B-37

Escenario: [US-6] CA6 [E1-R5] u1 busca disponibles en ST-08 sin B-060 AVERIADO
  Dado B-060 AVERIADO en ST-08
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-08&soloDisponibles=true
  Entonces responde 200 con total=6; ids=B-056 a B-059, P-019, P-020; B-060 ausente
  Origen: B-49

Escenario: [US-6] CA7 [E1-R5] u1 busca bicis disponibles en ST-08 sin B-060 AVERIADO
  Dado B-060 AVERIADO en ST-08
  Cuando u1 hace GET /api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true
  Entonces responde 200 con total=4; ids=B-056 a B-059
  Origen: B-50

Escenario: [US-6] CA8 [E1-R5] u1 excluye P-017 RESERVADO con batería 20 y soloDisponibles=true
  Dado P-017 RESERVADO, batería 20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20&soloDisponibles=true
  Entonces responde 200 con total=16; ids=P-001 a P-016; P-017 ausente
  Origen: B-55

## [US-7] Filtrar vehículos por batería mínima
Épica: E1 | Cubre: E1-R5 | Estimación: M | Depende de: - | Change: e1-busqueda | Capacidad: estaciones | Estado-CR: -
Decisiones: D-009
Como USUARIO quiero filtrar patinetes por batería mínima para elegir uno con carga suficiente.

Escenario: [US-7] CA1 [E1-R5] u1 filtra patinetes con batería 20 y obtiene 17
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20
  Entonces responde 200 con total=17; ids=P-001 a P-017; excluye P-018, P-019, P-020
  Origen: B-27

Escenario: [US-7] CA2 [E1-R5] u1 filtra bicis con batería 50 y obtiene lista vacía
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=BICI&bateriaMin=50
  Entonces responde 200 con total=0; lista vacía
  Origen: B-28

Escenario: [US-7] CA3 [E1-R5] u1 filtra con bateriaMin=19 y entra P-018
  Dado la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-018)
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=19
  Entonces responde 200 con total=18; ids=P-001 a P-018
  Origen: B-38

Escenario: [US-7] CA4 [E1-R5] u1 filtra con bateriaMin=20 y entra P-017
  Dado la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-017)
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20
  Entonces responde 200 con total=17; incluye P-017 (batería 20)
  Origen: B-39

Escenario: [US-7] CA5 [E1-R5] u1 filtra con bateriaMin=21 y sale P-017
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=21
  Entonces responde 200 con total=16; ids=P-001 a P-016; P-017 ausente
  Origen: B-40

Escenario: [US-7] CA6 [E1-R5] u1 filtra con bateriaMin=0 y solo salen patinetes
  Dado la semilla E1 sin cambios (extremo inferior)
  Cuando u1 hace GET /api/vehiculos?bateriaMin=0
  Entonces responde 200 con total=20; solo patinetes P-001 a P-020; sin bicis
  Origen: B-41

Escenario: [US-7] CA7 [E1-R5] u1 filtra con bateriaMin=100 y solo sale P-001
  Dado la semilla E1 sin cambios (extremo superior)
  Cuando u1 hace GET /api/vehiculos?bateriaMin=100
  Entonces responde 200 con total=1; ids=P-001
  Origen: B-42

Escenario: [US-7] CA8 [E1-R5] u1 filtra con bateriaMin=50 y salen 13 patinetes
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=50
  Entonces responde 200 con total=13; ids=P-001 a P-013; sin bicis
  Origen: B-47

## [US-8] Rechazar parámetros de búsqueda inválidos
Épica: E1 | Cubre: E1-R5 | Estimación: M | Depende de: e1-busqueda | Change: e1-contrato | Capacidad: estaciones | Estado-CR: -
Decisiones: D-001, D-009, D-013
Como USUARIO quiero recibir un error claro cuando un parámetro de búsqueda es inválido para corregir mi consulta.

Escenario: [US-8] CA1 [E1-R5] u1 usa bateriaMin=101 y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=101
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-43

Escenario: [US-8] CA2 [E1-R5] u1 usa bateriaMin=-1 y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=-1
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-44

Escenario: [US-8] CA3 [E1-R5] u1 usa bateriaMin=abc y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=abc
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-45

Escenario: [US-8] CA4 [E1-R5] u1 usa bateriaMin=50.5 y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=50.5
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-46

Escenario: [US-8] CA5 [E1-R5] u1 usa tipo=DRON y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=DRON
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-51

Escenario: [US-8] CA6 [E1-R5] u1 usa soloDisponibles=si y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?soloDisponibles=si
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-52

Escenario: [US-8] CA7 [E1-R5] u1 usa tipo=DRON con ST-99 y gana PARAMETRO_INVALIDO
  Dado que no existe ST-99
  Cuando u1 hace GET /api/vehiculos?tipo=DRON&estacionId=ST-99
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-54

## [US-9] Rechazar tipo en minúsculas y parámetros vacíos
Épica: E1 | Cubre: E1-R5 | Estimación: S | Depende de: e1-busqueda | Change: e1-contrato | Capacidad: estaciones | Estado-CR: -
Decisiones: D-031
Como USUARIO quiero que un tipo en minúsculas o un parámetro vacío se rechacen para no obtener resultados ambiguos.

Escenario: [US-9] CA1 [E1-R5] u1 usa tipo=bici en minúsculas y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=bici
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-75

Escenario: [US-9] CA2 [E1-R5] u1 usa bateriaMin vacío y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?bateriaMin=
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-76

Escenario: [US-9] CA3 [E1-R5] u1 usa estacionId vacío y da PARAMETRO_INVALIDO
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?estacionId=
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-77

## [US-10] Marcar batería baja en patinetes
Épica: E1 | Cubre: E1-R6 | Estimación: M | Depende de: e1-estaciones, e1-busqueda | Change: e1-derivados | Capacidad: estaciones | Estado-CR: -
Decisiones: D-005, D-010
Como USUARIO quiero ver qué patinetes tienen batería baja para no ir a por uno que no podré reservar.

Escenario: [US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja
  Dado P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 con P-018 presente; P-018 reservable=false; P-018 bateriaBaja=true
  Origen: B-57

Escenario: [US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite
  Dado P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06
  Entonces responde 200 con P-017 reservable=true; P-017 bateriaBaja=false
  Origen: B-58

Escenario: [US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable
  Dado P-016 DISPONIBLE, batería 40 en ST-06 y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06
  Entonces responde 200 con P-016 reservable=true; P-016 bateriaBaja=false
  Origen: B-59

Escenario: [US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08
  Dado P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20
  Cuando u1 hace GET /api/estaciones/ST-08
  Entonces responde 200 con P-019 reservable=false; P-019 bateriaBaja=true; P-020 reservable=false; P-020 bateriaBaja=true
  Origen: B-60

Escenario: [US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0
  Dado la semilla E1 sin cambios y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?bateriaMin=0
  Entonces responde 200 con P-018, P-019 y P-020 presentes con reservable=false y bateriaBaja=true
  Origen: B-61

## [US-11] Calcular si un vehículo es reservable según su estado
Épica: E1 | Cubre: E1-R6 | Estimación: M | Depende de: e1-estaciones, e1-busqueda | Change: e1-derivados | Capacidad: estaciones | Estado-CR: -
Decisiones: D-005, D-010, D-013
Como USUARIO quiero ver si un vehículo es reservable según su estado y su batería para no intentar reservar uno que no lo es.

Escenario: [US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja
  Dado B-001 DISPONIBLE (bici)
  Cuando u1 hace GET /api/vehiculos?tipo=BICI
  Entonces responde 200 con B-001 reservable=true; B-001 bateriaBaja=false
  Origen: B-62

Escenario: [US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable
  Dado B-060 AVERIADO (bici)
  Cuando u1 hace GET /api/vehiculos?tipo=BICI
  Entonces responde 200 con B-060 reservable=false; B-060 bateriaBaja=false
  Origen: B-63

Escenario: [US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable
  Dado P-001 RESERVADO, batería 100 y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE
  Entonces responde 200 con P-001 reservable=false; P-001 bateriaBaja=false
  Origen: B-64

Escenario: [US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja
  Dado P-018 AVERIADO, batería 19 y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 con P-018 reservable=false; P-018 bateriaBaja=true
  Origen: B-65

Escenario: [US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja
  Dado P-018 RESERVADO, batería 19 y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 con P-018 reservable=false; P-018 bateriaBaja=true
  Origen: B-66

Escenario: [US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA
  Dado P-018 DISPONIBLE con batería 100 tras resolver una incidencia BATERIA (E4-R11) y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
  Entonces responde 200 con P-018 reservable=true; P-018 bateriaBaja=false
  Origen: B-67

Escenario: [US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19
  Dado P-017 DISPONIBLE con batería 19 tras devolverse un viaje de 3 minutos desde batería 20 (E2-R11) y bateria_min=20
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06
  Entonces responde 200 con P-017 reservable=false; P-017 bateriaBaja=true
  Origen: B-68

## [US-12] Ordenar estaciones y vehículos de forma estable
Épica: E1 | Cubre: E1-R7 | Estimación: M | Depende de: e1-estaciones, e1-busqueda | Change: e1-contrato | Capacidad: estaciones | Estado-CR: -
Decisiones: D-011, D-012
Como USUARIO quiero que las listas salgan siempre en el mismo orden para encontrar rápido lo que busco.

Escenario: [US-12] CA1 [E1-R7] u1 ve las estaciones ordenadas por nombre con Acceso Camino de Vera primero
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/estaciones
  Entonces responde 200 con orden=ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03 (Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF)
  Origen: B-69

Escenario: [US-12] CA2 [E1-R7] u1 ve los vehículos de B-001 a B-060 y después P-001 a P-020
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos
  Entonces responde 200 con orden=B-001 a B-060 y después P-001 a P-020
  Origen: B-70

Escenario: [US-12] CA3 [E1-R7] u1 ve los vehículos de la ficha de ST-01 en orden
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/estaciones/ST-01
  Entonces responde 200 con vehiculos en orden=B-001 a B-010 y después P-001 a P-004
  Origen: B-71

Escenario: [US-12] CA4 [E1-R7] u1 ve los vehículos de ST-07 en orden
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-07
  Entonces responde 200 con orden=B-051, B-052, B-053, B-054, B-055, P-018
  Origen: B-72

Escenario: [US-12] CA5 [E1-R7] u1 ve ST-01 antes que ST-10 con el mismo nombre Ágora
  Dado se añade ST-10 activa de nombre Ágora
  Cuando u1 hace GET /api/estaciones
  Entonces responde 200 con ST-01 antes que ST-10 (mismo nombre, desempate por id)
  Origen: B-73

Escenario: [US-12] CA6 [E1-R7] u1 ve los patinetes filtrados de P-001 a P-017 en orden
  Dado la semilla E1 sin cambios
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20
  Entonces responde 200 con orden=P-001 a P-017
  Origen: B-74

## [US-13] Ver el listado de estaciones con su fila de docks
Épica: E1 | Cubre: E1-R1, E1-R2, E1-R4, E1-R7 | Estimación: M | Depende de: e1-estaciones, e1-busqueda, e1-derivados, e1-contrato | Change: e1-web | Capacidad: web | Estado-CR: -
Decisiones: D-015, D-011, D-030, D-033
Como USUARIO quiero ver en pantalla cada estación con sus bicis, patinetes, docks libres y semáforo para decidir adónde ir.

Escenario: [US-13] CA1 [E1-R1] u1 ve 8 estaciones en el listado y ST-09 no aparece
  Dado la semilla E1 sin cambios
  Cuando u1 abre la pantalla de estaciones
  Entonces el listado muestra 8 estaciones y no muestra ST-09
  Origen: B-01

Escenario: [US-13] CA2 [E1-R1] u1 ve la fila de ST-01 con 10 bicis y 4 patinetes
  Dado la semilla E1 sin cambios
  Cuando u1 abre la pantalla de estaciones
  Entonces la fila de ST-01 muestra 10 bicis y 4 patinetes disponibles
  Origen: B-01

Escenario: [US-13] CA3 [E1-R2] u1 ve la fila de ST-01 con 2 docks libres
  Dado la semilla E1 sin cambios
  Cuando u1 abre la pantalla de estaciones
  Entonces la fila de ST-01 muestra Docks libres 2
  Origen: B-08

Escenario: [US-13] CA4 [E1-R4] u1 ve la fila de ST-01 con semáforo NORMAL
  Dado la semilla E1 sin cambios (ST-01: 14 DISPONIBLES, docksLibres=2)
  Cuando u1 abre la pantalla de estaciones
  Entonces la fila de ST-01 muestra el semáforo NORMAL
  Origen: B-20

Escenario: [US-13] CA5 [E1-R4] u1 ve la fila de ST-05 con semáforo VACIA y 12 docks libres
  Dado los 8 vehículos de ST-05 EN_USO
  Cuando u1 abre la pantalla de estaciones
  Entonces la fila de ST-05 muestra el semáforo VACIA, Docks libres 12, 0 bicis y 0 patinetes
  Origen: B-21

Escenario: [US-13] CA6 [E1-R4] u1 ve la fila de ST-01 con semáforo LLENA y 0 docks libres
  Dado ST-01 (capacidad 16) con 16 vehículos presentes, 14 DISPONIBLES (2 añadidos con la db del arnés dentro del test)
  Cuando u1 abre la pantalla de estaciones
  Entonces la fila de ST-01 muestra el semáforo LLENA y Docks libres 0
  Origen: B-24

Escenario: [US-13] CA7 [E1-R7] u1 ve el listado con Acceso Camino de Vera primero
  Dado la semilla E1 sin cambios
  Cuando u1 abre la pantalla de estaciones
  Entonces el listado muestra las estaciones en el orden ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03 (Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF)
  Origen: B-69

## [US-14] Ver el detalle de una estación
Épica: E1 | Cubre: E1-R1, E1-R2, E1-R3, E1-R6, E1-R7 | Estimación: M | Depende de: e1-estaciones, e1-busqueda, e1-derivados, e1-contrato | Change: e1-web | Capacidad: web | Estado-CR: -
Decisiones: D-015, D-003, D-010, D-012, D-033
Como USUARIO quiero abrir el detalle de una estación con [Ver] para conocer sus vehículos y cuáles puedo reservar.

Escenario: [US-14] CA1 [E1-R1] u1 ve el detalle de ST-01 con 14 vehículos
  Dado ST-01 activa=true con 14 vehículos
  Cuando u1 pulsa [Ver] en la fila de ST-01
  Entonces el detalle muestra 14 vehículos (B-001 a B-010; P-001 a P-004)
  Origen: B-04

Escenario: [US-14] CA2 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-09 inactiva
  Dado ST-09 con activa=false
  Cuando u1 abre el detalle de ST-09
  Entonces la pantalla muestra el aviso de estación no encontrada (NO_ENCONTRADO)
  Origen: B-02

Escenario: [US-14] CA3 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-99 inexistente
  Dado que no existe ST-99
  Cuando u1 abre el detalle de ST-99
  Entonces la pantalla muestra el aviso de estación no encontrada (NO_ENCONTRADO)
  Origen: B-03

Escenario: [US-14] CA4 [E1-R2] u1 ve el detalle de ST-08 con 9 docks libres
  Dado B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes)
  Cuando u1 pulsa [Ver] en la fila de ST-08
  Entonces el detalle muestra Docks libres 9 (16 - 7)
  Origen: B-09

Escenario: [US-14] CA5 [E1-R3] u1 ve el detalle de ST-08 sin contar B-060 AVERIADO
  Dado B-060 AVERIADO en ST-08
  Cuando u1 pulsa [Ver] en la fila de ST-08
  Entonces el detalle muestra 4 bicis y 2 patinetes disponibles
  Origen: B-15

Escenario: [US-14] CA6 [E1-R6] u1 ve P-019 y P-020 con batería baja en el detalle de ST-08
  Dado P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20
  Cuando u1 pulsa [Ver] en la fila de ST-08
  Entonces el detalle marca P-019 y P-020 con batería baja y no reservables
  Origen: B-60

Escenario: [US-14] CA7 [E1-R7] u1 ve los vehículos de ST-01 en orden
  Dado la semilla E1 sin cambios
  Cuando u1 pulsa [Ver] en la fila de ST-01
  Entonces el detalle muestra los vehículos en el orden B-001 a B-010 y después P-001 a P-004
  Origen: B-71

## [US-15] Buscar vehículos con filtros en pantalla
Épica: E1 | Cubre: E1-R5, E1-R6 | Estimación: M | Depende de: e1-estaciones, e1-busqueda, e1-derivados, e1-contrato | Change: e1-web | Capacidad: web | Estado-CR: -
Decisiones: D-015, D-009, D-010
Como USUARIO quiero filtrar por Tipo, Estación, Batería ≥ y Solo disponibles para encontrar el vehículo que me interesa.

Escenario: [US-15] CA1 [E1-R5] u1 ve 80 vehículos sin aplicar filtros
  Dado la semilla E1 sin cambios
  Cuando u1 abre la búsqueda de vehículos sin filtros
  Entonces la búsqueda muestra 80 vehículos, incluido B-060 AVERIADO
  Origen: B-29

Escenario: [US-15] CA2 [E1-R5] u1 ve 17 patinetes con Tipo Patinete y Batería 20
  Dado la semilla E1 sin cambios
  Cuando u1 elige Tipo Patinete y Batería ≥ 20
  Entonces la búsqueda muestra 17 vehículos, de P-001 a P-017, y no muestra P-018, P-019 ni P-020
  Origen: B-27

Escenario: [US-15] CA3 [E1-R5] u1 ve 6 vehículos al elegir la estación ST-07
  Dado la semilla E1 sin cambios
  Cuando u1 elige Estación ST-07
  Entonces la búsqueda muestra 6 vehículos: B-051 a B-055 y P-018
  Origen: B-32

Escenario: [US-15] CA4 [E1-R5] u1 ve 79 vehículos con Solo disponibles marcado
  Dado B-060 AVERIADO
  Cuando u1 marca Solo disponibles
  Entonces la búsqueda muestra 79 vehículos y no muestra B-060
  Origen: B-33

Escenario: [US-15] CA5 [E1-R5] u1 no ve resultados con Tipo Bici y Batería 50
  Dado la semilla E1 sin cambios
  Cuando u1 elige Tipo Bici y Batería ≥ 50
  Entonces la búsqueda muestra una lista vacía
  Origen: B-28

Escenario: [US-15] CA6 [E1-R5] u1 ve el error de parámetro con Batería 101
  Dado la semilla E1 sin cambios
  Cuando u1 escribe Batería ≥ 101
  Entonces la pantalla muestra el error de parámetro inválido (PARAMETRO_INVALIDO)
  Origen: B-43

Escenario: [US-15] CA7 [E1-R6] u1 ve P-018 con batería baja y no reservable
  Dado P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
  Cuando u1 elige Tipo Patinete y Estación ST-07
  Entonces la búsqueda muestra P-018 con batería baja y no reservable
  Origen: B-57

Escenario: [US-15] CA8 [E1-R6] u1 ve P-017 con batería 20 reservable
  Dado P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20
  Cuando u1 elige Tipo Patinete y Estación ST-06
  Entonces la búsqueda muestra P-017 reservable y sin batería baja
  Origen: B-58

## Pendiente

- Ninguno. El hueco (B) de E1-R1 queda resuelto por D-033 y D-003: una estación inactiva no se lista, sus docks no se calculan y GET /api/estaciones/ST-09 da 404 NO_ENCONTRADO.

## Cobertura

Las historias US-13 a US-15 (pantallas) reutilizan como Origen filas ya cubiertas por las historias de API; no añaden filas nuevas. Su correspondencia está en la segunda tabla.

| fila de requisitos | historia, escenario |
|---|---|
| B-01 | US-1 CA1 |
| B-02 | US-1 CA2 |
| B-03 | US-1 CA3 |
| B-04 | US-1 CA4 |
| B-05 | US-1 CA5 |
| B-06 | US-1 CA6 |
| B-07 | US-1 CA7 |
| B-08 | US-2 CA1 |
| B-09 | US-2 CA2 |
| B-10 | US-2 CA3 |
| B-11 | US-2 CA4 |
| B-12 | US-2 CA5 |
| B-13 | US-2 CA6 |
| B-14 | US-2 CA7 |
| B-15 | US-3 CA1 |
| B-16 | US-3 CA2 |
| B-17 | US-3 CA3 |
| B-18 | US-3 CA4 |
| B-19 | US-3 CA5 |
| B-20 | US-4 CA1 |
| B-21 | US-4 CA2 |
| B-22 | US-4 CA3 |
| B-23 | US-4 CA4 |
| B-24 | US-4 CA5 |
| B-25 | US-4 CA6 |
| B-26 | US-4 CA7 |
| B-27 | US-7 CA1 |
| B-28 | US-7 CA2 |
| B-29 | US-5 CA1 |
| B-30 | US-5 CA2 |
| B-31 | US-5 CA3 |
| B-32 | US-5 CA4 |
| B-33 | US-6 CA1 |
| B-34 | US-6 CA2 |
| B-35 | US-6 CA3 |
| B-36 | US-6 CA4 |
| B-37 | US-6 CA5 |
| B-38 | US-7 CA3 |
| B-39 | US-7 CA4 |
| B-40 | US-7 CA5 |
| B-41 | US-7 CA6 |
| B-42 | US-7 CA7 |
| B-43 | US-8 CA1 |
| B-44 | US-8 CA2 |
| B-45 | US-8 CA3 |
| B-46 | US-8 CA4 |
| B-47 | US-7 CA8 |
| B-48 | US-5 CA6 |
| B-49 | US-6 CA6 |
| B-50 | US-6 CA7 |
| B-51 | US-8 CA5 |
| B-52 | US-8 CA6 |
| B-53 | US-5 CA5 |
| B-54 | US-8 CA7 |
| B-55 | US-6 CA8 |
| B-56 | US-5 CA7 |
| B-57 | US-10 CA1 |
| B-58 | US-10 CA2 |
| B-59 | US-10 CA3 |
| B-60 | US-10 CA4 |
| B-61 | US-10 CA5 |
| B-62 | US-11 CA1 |
| B-63 | US-11 CA2 |
| B-64 | US-11 CA3 |
| B-65 | US-11 CA4 |
| B-66 | US-11 CA5 |
| B-67 | US-11 CA6 |
| B-68 | US-11 CA7 |
| B-69 | US-12 CA1 |
| B-70 | US-12 CA2 |
| B-71 | US-12 CA3 |
| B-72 | US-12 CA4 |
| B-73 | US-12 CA5 |
| B-74 | US-12 CA6 |
| B-75 | US-9 CA1 |
| B-76 | US-9 CA2 |
| B-77 | US-9 CA3 |

Escenarios de pantalla (Origen reutilizado, sin filas nuevas):

| escenario de pantalla | Origen |
|---|---|
| US-13 CA1, CA2 | B-01 |
| US-13 CA3 | B-08 |
| US-13 CA4 | B-20 |
| US-13 CA5 | B-21 |
| US-13 CA6 | B-24 |
| US-13 CA7 | B-69 |
| US-14 CA1 | B-04 |
| US-14 CA2 | B-02 |
| US-14 CA3 | B-03 |
| US-14 CA4 | B-09 |
| US-14 CA5 | B-15 |
| US-14 CA6 | B-60 |
| US-14 CA7 | B-71 |
| US-15 CA1 | B-29 |
| US-15 CA2 | B-27 |
| US-15 CA3 | B-32 |
| US-15 CA4 | B-33 |
| US-15 CA5 | B-28 |
| US-15 CA6 | B-43 |
| US-15 CA7 | B-57 |
| US-15 CA8 | B-58 |
