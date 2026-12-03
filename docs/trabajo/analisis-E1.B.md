analista: B, ID: E1, reloj base: 2026-12-01 09:10 Europe/Madrid

| id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |
|---|---|---|---|---|---|---|---|---|---|
| B-01 | E1-R1 | u1 | semilla E1 sin cambios | GET /api/estaciones | 200 | - | total=8; ST-09 ausente; ST-01 bicisDisponibles=10; ST-01 patinetesDisponibles=4; ST-01 docksLibres=2; ST-01 semaforo=NORMAL | - | D-033 |
| B-02 | E1-R1 | u1 | ST-09 con activa=false | GET /api/estaciones/ST-09 | 404 | NO_ENCONTRADO | - | - | D-033 |
| B-03 | E1-R1 | u1 | no existe ST-99 | GET /api/estaciones/ST-99 | 404 | NO_ENCONTRADO | - | - | - |
| B-04 | E1-R1 | u1 | ST-01 activa=true con 14 vehículos | GET /api/estaciones/ST-01 | 200 | - | vehiculos=14 (B-001 a B-010; P-001 a P-004) | - | - |
| B-05 | E1-R1 | u1 | B-001 DISPONIBLE asignado a ST-09 (activa=false); resto de la semilla igual | GET /api/vehiculos | 200 | - | B-001 ausente; total=79 | - | D-033 |
| B-06 | E1-R1 | u1 | ST-09 con activa=false | GET /api/vehiculos?estacionId=ST-09 | 404 | NO_ENCONTRADO | - | - | D-033 |
| B-07 | E1-R1 | u1 | ST-01 pasa a activa=false; resto de la semilla igual | GET /api/estaciones | 200 | - | total=7; ST-01 ausente; ST-09 ausente | - | D-033 |
| B-08 | E1-R2 | u1 | semilla E1 sin cambios | GET /api/estaciones/ST-01 | 200 | - | docksLibres=2 (16 - 14) | - | - |
| B-09 | E1-R2 | u1 | B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes) | GET /api/estaciones/ST-08 | 200 | - | docksLibres=9 (16 - 7); bicisDisponibles=4; patinetesDisponibles=2 | - | - |
| B-10 | E1-R2 | u1 | semilla E1 sin cambios | GET /api/estaciones/ST-07 | 200 | - | docksLibres=6 (12 - 6) | - | - |
| B-11 | E1-R2 | u1 | B-001 RESERVADO por u1 en ST-01 | GET /api/estaciones/ST-01 | 200 | - | docksLibres=2; bicisDisponibles=9 | - | - |
| B-12 | E1-R2 | u1 | B-001 EN_USO con estacionId=null; ST-01 tiene 13 vehículos presentes | GET /api/estaciones/ST-01 | 200 | - | docksLibres=3 (16 - 13); bicisDisponibles=9 | - | D-007, D-034 |
| B-13 | E1-R2 | u1 | ST-01 (capacidad 16) con 16 vehículos presentes (2 añadidos con la db del arnés dentro del test) | GET /api/estaciones/ST-01 | 200 | - | docksLibres=0 (16 - 16) | - | D-007, D-032 |
| B-14 | E1-R2 | u1 | ST-01 con los 4 patinetes EN_USO | GET /api/estaciones/ST-01 | 200 | - | docksLibres=6; patinetesDisponibles=0; bicisDisponibles=10 | - | D-007 |
| B-15 | E1-R3 | u1 | B-060 AVERIADO en ST-08 | GET /api/estaciones/ST-08 | 200 | - | bicisDisponibles=4; patinetesDisponibles=2 | - | - |
| B-16 | E1-R3 | u1 | P-018 DISPONIBLE, batería 19 en ST-07 | GET /api/estaciones/ST-07 | 200 | - | patinetesDisponibles=1; bicisDisponibles=5 | bateria_min=20 | D-008 |
| B-17 | E1-R3 | u1 | P-001 RESERVADO en ST-01 | GET /api/estaciones/ST-01 | 200 | - | patinetesDisponibles=3; docksLibres=2 | - | - |
| B-18 | E1-R3 | u1 | P-001 AVERIADO en ST-01 | GET /api/estaciones/ST-01 | 200 | - | patinetesDisponibles=3; docksLibres=2 | - | - |
| B-19 | E1-R3 | u1 | P-001 EN_USO con estacionId=null | GET /api/estaciones/ST-01 | 200 | - | patinetesDisponibles=3; docksLibres=3 | - | - |
| B-20 | E1-R4 | u1 | semilla E1 sin cambios (ST-01: 14 DISPONIBLES, docksLibres=2) | GET /api/estaciones/ST-01 | 200 | - | semaforo=NORMAL | - | D-030 |
| B-21 | E1-R4 | u1 | los 8 vehículos de ST-05 EN_USO | GET /api/estaciones/ST-05 | 200 | - | semaforo=VACIA; docksLibres=12; bicisDisponibles=0; patinetesDisponibles=0 | - | D-030 |
| B-22 | E1-R4 | u1 | ST-07: P-018 RESERVADO y B-051 a B-055 AVERIADOS (ningún DISPONIBLE) | GET /api/estaciones/ST-07 | 200 | - | semaforo=VACIA; docksLibres=6 | - | D-030 |
| B-23 | E1-R4 | u1 | ST-07 con B-052 a B-055 y P-018 EN_USO y B-051 DISPONIBLE | GET /api/estaciones/ST-07 | 200 | - | semaforo=NORMAL; bicisDisponibles=1; patinetesDisponibles=0; docksLibres=11 | - | D-030 |
| B-24 | E1-R4 | u1 | ST-01 (capacidad 16) con 16 vehículos presentes, 14 DISPONIBLES (2 añadidos con la db del arnés dentro del test) | GET /api/estaciones/ST-01 | 200 | - | semaforo=LLENA; docksLibres=0 | - | D-030 |
| B-25 | E1-R4 | u1 | ST-01 (capacidad 16) con 15 vehículos presentes, DISPONIBLES (docksLibres=1) | GET /api/estaciones/ST-01 | 200 | - | semaforo=NORMAL; docksLibres=1 | - | D-030 |
| B-26 | E1-R4 | u1 | ST-08 (capacidad 16) con 16 vehículos presentes, todos RESERVADO o AVERIADO (ninguno DISPONIBLE) | GET /api/estaciones/ST-08 | 200 | - | semaforo=LLENA; docksLibres=0; bicisDisponibles=0; patinetesDisponibles=0 | - | D-030 |
| B-27 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 | 200 | - | total=17; ids=P-001 a P-017; excluye P-018, P-019, P-020 | - | - |
| B-28 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=BICI&bateriaMin=50 | 200 | - | total=0; lista vacía | - | D-009 |
| B-29 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos | 200 | - | total=80; incluye B-060 AVERIADO | - | D-009, D-034 |
| B-30 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=BICI | 200 | - | total=60; ids=B-001 a B-060 | - | - |
| B-31 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=PATINETE | 200 | - | total=20; ids=P-001 a P-020 | - | - |
| B-32 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?estacionId=ST-07 | 200 | - | total=6; ids=B-051 a B-055 y P-018 | - | - |
| B-33 | E1-R5 | u1 | B-060 AVERIADO | GET /api/vehiculos?soloDisponibles=true | 200 | - | total=79; B-060 ausente | - | D-009 |
| B-34 | E1-R5 | u1 | B-060 AVERIADO | GET /api/vehiculos?soloDisponibles=false | 200 | - | total=80; B-060 presente | - | D-009 |
| B-35 | E1-R5 | u1 | P-002 RESERVADO | GET /api/vehiculos?tipo=PATINETE&soloDisponibles=true | 200 | - | total=19; P-002 ausente | - | D-009 |
| B-36 | E1-R5 | u1 | P-002 RESERVADO | GET /api/vehiculos?tipo=PATINETE | 200 | - | total=20; P-002 presente | - | D-009 |
| B-37 | E1-R5 | u1 | P-001 EN_USO con estacionId=null | GET /api/vehiculos?tipo=PATINETE | 200 | - | total=19; P-001 ausente | - | D-009, D-034 |
| B-38 | E1-R5 | u1 | semilla E1 sin cambios (límite bateriaMin igual a la batería de P-018) | GET /api/vehiculos?tipo=PATINETE&bateriaMin=19 | 200 | - | total=18; ids=P-001 a P-018 | - | - |
| B-39 | E1-R5 | u1 | semilla E1 sin cambios (límite bateriaMin igual a la batería de P-017) | GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 | 200 | - | total=17; incluye P-017 (batería 20) | - | - |
| B-40 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=PATINETE&bateriaMin=21 | 200 | - | total=16; ids=P-001 a P-016; P-017 ausente | - | - |
| B-41 | E1-R5 | u1 | semilla E1 sin cambios (extremo inferior) | GET /api/vehiculos?bateriaMin=0 | 200 | - | total=20; solo patinetes P-001 a P-020; sin bicis | - | D-009 |
| B-42 | E1-R5 | u1 | semilla E1 sin cambios (extremo superior) | GET /api/vehiculos?bateriaMin=100 | 200 | - | total=1; ids=P-001 | - | D-009 |
| B-43 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=101 | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-44 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=-1 | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-45 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=abc | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-46 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=50.5 | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-47 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=50 | 200 | - | total=13; ids=P-001 a P-013; sin bicis | - | D-009 |
| B-48 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-01&bateriaMin=90 | 200 | - | total=3; ids=P-001, P-002, P-003; P-004 (batería 88) ausente | - | - |
| B-49 | E1-R5 | u1 | B-060 AVERIADO en ST-08 | GET /api/vehiculos?estacionId=ST-08&soloDisponibles=true | 200 | - | total=6; ids=B-056 a B-059, P-019, P-020; B-060 ausente | - | D-009 |
| B-50 | E1-R5 | u1 | B-060 AVERIADO en ST-08 | GET /api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true | 200 | - | total=4; ids=B-056 a B-059 | - | D-009 |
| B-51 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=DRON | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-52 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?soloDisponibles=si | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-53 | E1-R5 | u1 | no existe ST-99 | GET /api/vehiculos?estacionId=ST-99 | 404 | NO_ENCONTRADO | - | - | - |
| B-54 | E1-R5 | u1 | no existe ST-99 | GET /api/vehiculos?tipo=DRON&estacionId=ST-99 | 422 | PARAMETRO_INVALIDO | - | - | D-009 |
| B-55 | E1-R5 | u1 | P-017 RESERVADO, batería 20 | GET /api/vehiculos?tipo=PATINETE&bateriaMin=20&soloDisponibles=true | 200 | - | total=16; ids=P-001 a P-016; P-017 ausente | - | D-009 |
| B-56 | E1-R5 | u1 | semilla E1 sin cambios (P-018 en ST-07 con batería 19) | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07&bateriaMin=20 | 200 | - | total=0; lista vacía | - | - |
| B-57 | E1-R6 | u1 | P-018 DISPONIBLE, batería 19 en ST-07 | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 | 200 | - | P-018 presente; P-018 reservable=false; P-018 bateriaBaja=true | bateria_min=20 | D-005, D-010 |
| B-58 | E1-R6 | u1 | P-017 DISPONIBLE, batería 20 en ST-06 (límite) | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 | 200 | - | P-017 reservable=true; P-017 bateriaBaja=false | bateria_min=20 | D-005, D-010 |
| B-59 | E1-R6 | u1 | P-016 DISPONIBLE, batería 40 en ST-06 | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 | 200 | - | P-016 reservable=true; P-016 bateriaBaja=false | bateria_min=20 | D-010 |
| B-60 | E1-R6 | u1 | P-019 batería 10 y P-020 batería 5 en ST-08 | GET /api/estaciones/ST-08 | 200 | - | P-019 reservable=false; P-019 bateriaBaja=true; P-020 reservable=false; P-020 bateriaBaja=true | bateria_min=20 | D-010 |
| B-61 | E1-R6 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin=0 | 200 | - | P-018, P-019 y P-020 presentes con reservable=false y bateriaBaja=true | bateria_min=20 | D-010 |
| B-62 | E1-R6 | u1 | B-001 DISPONIBLE (bici) | GET /api/vehiculos?tipo=BICI | 200 | - | B-001 reservable=true; B-001 bateriaBaja=false | - | D-010 |
| B-63 | E1-R6 | u1 | B-060 AVERIADO (bici) | GET /api/vehiculos?tipo=BICI | 200 | - | B-060 reservable=false; B-060 bateriaBaja=false | - | D-010 |
| B-64 | E1-R6 | u1 | P-001 RESERVADO, batería 100 | GET /api/vehiculos?tipo=PATINETE | 200 | - | P-001 reservable=false; P-001 bateriaBaja=false | bateria_min=20 | D-010 |
| B-65 | E1-R6 | u1 | P-018 AVERIADO, batería 19 | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 | 200 | - | P-018 reservable=false; P-018 bateriaBaja=true | bateria_min=20 | D-010 |
| B-66 | E1-R6 | u1 | P-018 RESERVADO, batería 19 | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 | 200 | - | P-018 reservable=false; P-018 bateriaBaja=true | bateria_min=20 | D-010 |
| B-67 | E1-R6 | u1 | P-018 DISPONIBLE con batería 100 tras resolver una incidencia BATERIA (E4-R11) | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 | 200 | - | P-018 reservable=true; P-018 bateriaBaja=false | bateria_min=20 | D-005, D-010 |
| B-68 | E1-R6 | u1 | P-017 DISPONIBLE con batería 19 tras devolverse un viaje de 3 minutos desde batería 20 (E2-R11) | GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 | 200 | - | P-017 reservable=false; P-017 bateriaBaja=true | bateria_min=20 | D-005, D-010 |
| B-69 | E1-R7 | u1 | semilla E1 sin cambios | GET /api/estaciones | 200 | - | orden=ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03 (Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF) | - | D-011 |
| B-70 | E1-R7 | u1 | semilla E1 sin cambios | GET /api/vehiculos | 200 | - | orden=B-001 a B-060 y después P-001 a P-020 | - | D-012 |
| B-71 | E1-R7 | u1 | semilla E1 sin cambios | GET /api/estaciones/ST-01 | 200 | - | vehiculos en orden=B-001 a B-010 y después P-001 a P-004 | - | D-012 |
| B-72 | E1-R7 | u1 | semilla E1 sin cambios | GET /api/vehiculos?estacionId=ST-07 | 200 | - | orden=B-051, B-052, B-053, B-054, B-055, P-018 | - | D-012 |
| B-73 | E1-R7 | u1 | se añade ST-10 activa de nombre Ágora | GET /api/estaciones | 200 | - | ST-01 antes que ST-10 (mismo nombre, desempate por id) | - | D-011, D-012 |
| B-74 | E1-R7 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 | 200 | - | orden=P-001 a P-017 | - | D-012 |
| B-75 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?tipo=bici | 422 | PARAMETRO_INVALIDO | - | - | D-031 |
| B-76 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?bateriaMin= | 422 | PARAMETRO_INVALIDO | - | - | D-031 |
| B-77 | E1-R5 | u1 | semilla E1 sin cambios | GET /api/vehiculos?estacionId= | 422 | PARAMETRO_INVALIDO | - | - | D-031 |

## Huecos

HUECOS: SÍ (1)
- E1-R1: ¿una estación inactiva con vehículos DISPONIBLES cuenta sus docks en algún total? La épica y D-033 solo dicen que no se lista, que sus vehículos no aparecen en la búsqueda y que su ficha da 404.
