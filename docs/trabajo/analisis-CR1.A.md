analista: A, ID: CR1, reloj base: 2026-12-01 09:50 Europe/Madrid

| id | regla | actor | dado | cuando | status | code | efectos | parametros | decision | afecta |
|---|---|---|---|---|---|---|---|---|---|---|
| A-01 | CR1-C1 | u5 | Zonas sembradas Z-01 LIBRE, Z-02 PROHIBIDA, Z-03 LIBRE | POST /api/zonas {nombre: Plaza Nueva, tipo: LIBRE} | 201 | - | zona creada con tipo=LIBRE | - | - | NUEVA |
| A-02 | CR1-C1 | u1 | u1 USUARIO, sin bono | POST /api/zonas {nombre: Plaza Nueva, tipo: LIBRE} | 409 | ROL_NO_AUTORIZADO | zonas siguen siendo 3 | - | - | NUEVA |
| A-03 | CR1-C1 | u4 | u4 OPERARIO | POST /api/zonas {nombre: Plaza Nueva, tipo: LIBRE} | 409 | ROL_NO_AUTORIZADO | zonas siguen siendo 3 | - | - | NUEVA |
| A-04 | CR1-C2 | u1 | P-017 EN_USO desde las 09:40, batería 20 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | devolución libre aceptada | - | - | NUEVA |
| A-05 | CR1-C2 | u1 | B-001 EN_USO de u1 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 409 | DEVOLUCION_LIBRE_NO_PERMITIDA | préstamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | NUEVA |
| A-06 | CR1-C2 | u2 | P-017 EN_USO de u1 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 409 | NO_ES_TITULAR | préstamo sigue EN_CURSO | - | - | NUEVA |
| A-07 | CR1-C3 | u1 | P-017 EN_USO desde las 09:40 | POST /api/prestamos/{id}/devolver {zonaId: Z-02} | 409 | ZONA_PROHIBIDA | préstamo sigue EN_CURSO; P-017 sigue EN_USO | - | - | MODIFICA |
| A-08 | CR1-C3 | u1 | B-001 EN_USO de u1 | POST /api/prestamos/{id}/devolver {zonaId: Z-02} | 409 | DEVOLUCION_LIBRE_NO_PERMITIDA | préstamo sigue EN_CURSO | - | - | NUEVA |
| A-09 | CR1-C4 | u1 | P-017 EN_USO desde las 09:40, batería 20 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | P-017 pasa a FUERA_DE_ESTACION; zonaId=Z-01; bateria=17 | descarga_min_por_punto=3 | - | NUEVA |
| A-10 | CR1-C4 | u2 | P-017 FUERA_DE_ESTACION en Z-01 | POST /api/vehiculos/P-017/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-017 sigue FUERA_DE_ESTACION | - | - | NUEVA |
| A-11 | CR1-C4 | u2 | P-017 FUERA_DE_ESTACION en Z-01 | POST /api/vehiculos/P-017/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | P-017 sigue FUERA_DE_ESTACION | - | - | NUEVA |
| A-12 | CR1-C5 | u1 | P-017 EN_USO desde las 09:40, sin bono | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | importeCent=200; recargoCent=100; total=300 | recargo_libre_cent=100; patinete_desbloqueo_cent=50; patinete_min_cent=15 | - | NUEVA |
| A-13 | CR1-C5 | u2 | patinete EN_USO de u2 durante 10 min, BONO_PLUS vigente | POST /api/prestamos/{id}/devolver {zonaId: Z-03} | 200 | - | importeCent=100; recargoCent=100; bonoAplicado=PLUS; total=200 | recargo_libre_cent=100; plus_descuento_pct=50 | - | NUEVA |
| A-14 | CR1-C6 | u2 | u2 con 3 devoluciones libres en los últimos 7 días; patinete EN_USO de u2 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 409 | DEVOLUCION_LIBRE_BLOQUEADA | préstamo sigue EN_CURSO | devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7 | - | NUEVA |
| A-15 | CR1-C6 | u2 | u2 con 2 devoluciones libres en los últimos 7 días; patinete EN_USO de u2 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | tercera devolución libre aceptada | devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7 | - | NUEVA |
| A-16 | CR1-C7 | u4 | P-017 FUERA_DE_ESTACION en Z-01, batería 17; ST-02 con dock libre | POST /api/vehiculos/P-017/recoger {estacionId: ST-02} | 200 | - | P-017 pasa a DISPONIBLE; estacionId=ST-02 | bateria_min=20 | D-005 | NUEVA |
| A-17 | CR1-C7 | u1 | P-017 FUERA_DE_ESTACION en Z-01 | POST /api/vehiculos/P-017/recoger {estacionId: ST-02} | 409 | ROL_NO_AUTORIZADO | P-017 sigue FUERA_DE_ESTACION | - | - | NUEVA |
| A-18 | CR1-C7 | u4 | P-017 FUERA_DE_ESTACION; estación destino con docksLibres=0 | POST /api/vehiculos/P-017/recoger {estacionId: ST-05} | 409 | ESTACION_LLENA | P-017 sigue FUERA_DE_ESTACION | - | - | NUEVA |
| A-19 | CR1-C8 | u1 | P-017 FUERA_DE_ESTACION en Z-01 | GET /api/vehiculos?estado=FUERA_DE_ESTACION | 200 | - | lista incluye P-017 con zonaId=Z-01 | - | - | NUEVA |
| A-20 | E1-R2 | u1 | ST-02 con capacidad N y P-017 FUERA_DE_ESTACION en Z-01 | GET /api/estaciones | 200 | - | docksLibres de ST-02 no cuenta a P-017 | - | D-007 | MODIFICA |
| A-21 | E1-R3 | u1 | P-017 FUERA_DE_ESTACION en Z-01 | GET /api/estaciones | 200 | - | patinetesDisponibles no cuenta P-017 | - | D-008 | MODIFICA |
| A-22 | E1-R5 | u1 | P-017 FUERA_DE_ESTACION en Z-01 | GET /api/vehiculos?estado=FUERA_DE_ESTACION&tipo=PATINETE | 200 | - | solo patinetes FUERA_DE_ESTACION | - | D-009 | MODIFICA |
| A-23 | E2-R2 | u1 | P-017 FUERA_DE_ESTACION en Z-01 | POST /api/vehiculos/P-017/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-017 sigue FUERA_DE_ESTACION | - | - | MODIFICA |
| A-24 | E2-R8 | u4 | P-017 FUERA_DE_ESTACION; estación inactiva | POST /api/vehiculos/P-017/recoger {estacionId: ST-INACTIVA} | 409 | ESTACION_NO_OPERATIVA | P-017 sigue FUERA_DE_ESTACION | - | - | MODIFICA |
| A-25 | E2-R8 | u1 | P-018 EN_USO de u1 | POST /api/prestamos/{id}/devolver {estacionId: ST-INACTIVA} | 409 | ESTACION_NO_OPERATIVA | préstamo sigue EN_CURSO | - | - | SIN_CAMBIO |
| A-26 | E2-R9 | u1 | P-018 EN_USO de u1; ST-05 con docksLibres=0 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 409 | ESTACION_LLENA | préstamo sigue EN_CURSO | - | - | SIN_CAMBIO |
| A-27 | E2-R9 | u4 | P-017 FUERA_DE_ESTACION; ST-05 con docksLibres=0 | POST /api/vehiculos/P-017/recoger {estacionId: ST-05} | 409 | ESTACION_LLENA | P-017 sigue FUERA_DE_ESTACION | - | - | MODIFICA |
| A-28 | E2-R10 | u1 | P-017 EN_USO desde las 09:40 | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | préstamo pasa a FINALIZADO; P-017 pasa a FUERA_DE_ESTACION | - | - | MODIFICA |
| A-29 | E2-R10 | u1 | P-017 EN_USO desde las 09:40 | POST /api/prestamos/{id}/devolver {zonaId: Z-02} | 409 | ZONA_PROHIBIDA | préstamo sigue EN_CURSO | - | - | MODIFICA |
| A-30 | E3-R3 | u2 | u2 con 600 céntimos pagados hoy en tarifas; BONO_PLUS vigente | POST /api/prestamos/{id}/devolver {zonaId: Z-03} | 200 | - | importeCent=0; recargoCent=100 | tope_diario_cent=600; recargo_libre_cent=100 | - | MODIFICA |
| A-31 | E3-R4 | u1 | patinete EN_USO de u1 durante más de 4 h | POST /api/prestamos/{id}/devolver {zonaId: Z-01} | 200 | - | excedido=true; recargoCent=600 | recargo_cent=500; recargo_libre_cent=100; exceso_min=240 | - | MODIFICA |

## Huecos
HUECOS: SÍ (10)
- CR1-C1: ¿qué endpoint crea una Zona? El CR no da ruta ni cuerpo (se supuso POST /api/zonas). ¿Hay endpoint de listado de zonas?
- CR1-C1: ¿qué ve u5 en pantalla para crear zonas? El rol GESTOR en E0 solo habla del panel de flota; flujo sin regla.
- CR1-C4: ¿qué ocurre con una devolución libre si la batería del patinete queda bajo 20 %? ¿Quién la recarga? Flujo sin regla.
- CR1-C4: ¿una incidencia GRAVE (E4-R5) sobre un patinete FUERA_DE_ESTACION lo pone AVERIADO sin estación? Flujo sin regla.
- CR1-C5: ¿el recargo libre se suma al recargo por exceso de 5,00 € cuando coinciden (A-31 asume suma, 600)? ¿Y si el viaje no se cobra por incidencia GRAVE (E4-R7)?
- CR1-C6: ¿cuenta una devolución libre rechazada para el máximo de 3? ¿La ventana de 7 días es móvil desde la hora de la devolución? Los nombres devoluciones_libres_max, ventana_devoluciones_libres_dias y recargo_libre_cent son míos.
- CR1-C7: ¿recoger solo se admite sobre FUERA_DE_ESTACION o también sobre AVERIADO? ¿Qué code si el vehículo está en otro estado? Hueco de tarifa: ¿el status de ROL_NO_AUTORIZADO es 409 (D-001)?
- CR1-C8: contradice D-009 ("La búsqueda solo devuelve vehículos que están en una estación"): un FUERA_DE_ESTACION no tiene estación. Lo revisa una persona. ¿Qué valores admite el filtro estado y qué code si es inválido (PARAMETRO_INVALIDO)?
- E1-R2: contradice D-007 ("Un vehículo EN_USO siempre tiene estacionId = null"); falta decir lo mismo de FUERA_DE_ESTACION (estacionId = null, zonaId informado).
- E3-R3: ¿el tope diario de 6,00 € se aplica a viajes libres igual que a los de estación? Orden de validación del CR (NO_ES_TITULAR, DEVOLUCION_LIBRE_NO_PERMITIDA, ZONA_PROHIBIDA, DEVOLUCION_LIBRE_BLOQUEADA, ESTACION_NO_OPERATIVA, ESTACION_LLENA) cubierto solo por casos individuales; ¿qué pasa si se envían zonaId y estacionId a la vez? Flujo sin regla.
