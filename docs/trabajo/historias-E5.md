# Historias E5

## [US-80] Descargar mis viajes solo siendo el titular
Épica: E5 | Cubre: E5-R1 | Estimación: M | Depende de: nucleo, e2-reservar | Change: e5-exportar-viajes | Capacidad: exportacion | Estado-CR: -
Decisiones: D-001, D-013, D-050, D-097
Como USUARIO quiero descargar el CSV de mis viajes terminados, y que nadie más pueda descargarlo, para llevar mi historial fuera de la aplicación.

Escenario: [US-80] CA1 [E5-R1] u3 descarga sus 2 viajes, el más reciente primero
  Dado u3 con dos préstamos FINALIZADO de B-001 devueltos el 2-nov y el 20-nov a las 12:00 (ST-01 a ST-01); u2 también tiene préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con filas de datos=2; primera fila fin=2026-11-20T12:00; segunda fila fin=2026-11-02T12:00; ninguna fila de u2
  Origen: B-01

Escenario: [US-80] CA2 [E5-R1] u1 no puede descargar los viajes de u3
  Dado u3 con dos préstamos FINALIZADO
  Cuando u1 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 409 con code NO_ES_TITULAR y no se devuelve ninguna fila
  Origen: B-02

Escenario: [US-80] CA3 [E5-R1] u4 OPERARIO no puede descargar los viajes de u3
  Dado u4 OPERARIO; u3 con dos préstamos FINALIZADO
  Cuando u4 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 409 con code NO_ES_TITULAR y no se devuelve ninguna fila
  Origen: B-03

Escenario: [US-80] CA4 [E5-R1] el préstamo EN_CURSO de P-002 no aparece
  Dado u1 con un préstamo FINALIZADO de B-001 y otro EN_CURSO de P-002
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con filas de datos=1; fila de B-001 presente; fila de P-002 ausente
  Origen: B-04

Escenario: [US-80] CA5 [E5-R1] sin cabecera X-Usuario da PARAMETRO_INVALIDO
  Dado u1 existe; petición sin cabecera X-Usuario
  Cuando se hace GET /api/usuarios/u1/viajes.csv sin cabecera X-Usuario
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se devuelve ninguna fila
  Origen: B-05

Escenario: [US-80] CA6 [E5-R1] X-Usuario u9 da PARAMETRO_INVALIDO
  Dado cabecera X-Usuario=u9 (fuera de u1 a u5)
  Cuando se hace GET /api/usuarios/u1/viajes.csv con X-Usuario: u9
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se devuelve ninguna fila
  Origen: B-06

Escenario: [US-80] CA7 [E5-R1] u1 pide los viajes de u9 que no existe
  Dado u9 no existe
  Cuando u1 hace GET /api/usuarios/u9/viajes.csv
  Entonces responde 409 con code NO_ES_TITULAR y no se devuelve ninguna fila
  Origen: B-07

Escenario: [US-80] CA8 [E5-R1] mismo fin 2026-11-10T12:00 desempata por id descendente
  Dado u1 con dos préstamos FINALIZADO con el mismo fin 2026-11-10T12:00: A con id menor y B con id mayor
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con primera fila=B (id mayor); segunda fila=A (id menor)
  Origen: B-08

## [US-81] Recibir el CSV como fichero descargable, también vacío
Épica: E5 | Cubre: E5-R2, E5-R5 | Estimación: M | Depende de: nucleo, e2-reservar | Change: e5-exportar-viajes | Capacidad: exportacion | Estado-CR: -
Decisiones: D-097, D-098
Como USUARIO quiero que el CSV se abra bien en Excel y se descargue como fichero, incluso si no tengo viajes, para usarlo sin arreglarlo a mano.

Escenario: [US-81] CA1 [E5-R2] el cuerpo empieza con BOM UTF-8
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con primeros bytes del cuerpo=EF BB BF; texto en UTF-8
  Origen: B-09

Escenario: [US-81] CA2 [E5-R2] líneas con \r\n y campos con ;
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con líneas separadas por \r\n; campos separados por ;
  Origen: B-10

Escenario: [US-81] CA3 [E5-R2] cabecera más 2 filas son 3 líneas
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con primera línea=cabecera; líneas totales=3 (cabecera y 2 filas)
  Origen: B-11

Escenario: [US-81] CA4 [E5-R2] el cuerpo termina con \r\n tras la última fila
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con el cuerpo termina con \r\n tras la última fila
  Origen: B-12

Escenario: [US-81] CA5 [E5-R2] cabeceras Content-Type y Content-Disposition
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con Content-Type=text/csv; charset=utf-8; Content-Disposition=attachment; filename="viajes.csv"
  Origen: B-13

Escenario: [US-81] CA6 [E5-R5] u1 sin préstamos FINALIZADO recibe solo la cabecera
  Dado u1 sin ningún préstamo FINALIZADO
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con cuerpo=BOM y cabecera; filas de datos=0; la cabecera termina con \r\n
  Origen: B-24

Escenario: [US-81] CA7 [E5-R5] u1 solo con un préstamo EN_CURSO de B-001 recibe solo la cabecera
  Dado u1 solo con un préstamo EN_CURSO de B-001
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con cuerpo=BOM y cabecera; filas de datos=0
  Origen: B-25

## [US-82] Columnas de cada viaje exportado
Épica: E5 | Cubre: E5-R3 | Estimación: M | Depende de: e5-exportar-viajes | Change: e5-contenido-csv | Capacidad: exportacion | Estado-CR: -
Decisiones: D-050, D-060, D-099, D-102
Como USUARIO quiero que cada fila identifique el viaje, el vehículo y las estaciones o zona, para reconocer cada trayecto en mi historial.

Escenario: [US-82] CA1 [E5-R3] la cabecera lleva las 11 columnas
  Dado u3 con dos préstamos FINALIZADO
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con cabecera=codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur
  Origen: B-14

Escenario: [US-82] CA2 [E5-R3] viaje excedido de B-001 del 20-nov
  Dado u3 con préstamo FINALIZADO del 20-nov: B-001, ST-01 a ST-01, fin 12:00, excedido
  Cuando u3 hace GET /api/usuarios/u3/viajes.csv
  Entonces responde 200 con primera fila con 11 campos; codigo=BC- seguido del id del préstamo con 4 cifras (BC-0001 si el id es 1); vehiculo=B-001; tipo=BICI; origen=ST-01; destino=ST-01; fin=2026-11-20T12:00; recargo_eur=5,00
  Origen: B-15

Escenario: [US-82] CA3 [E5-R3] patinete P-002 devuelto en ST-01
  Dado u1 con préstamo FINALIZADO de P-002 (patinete) devuelto en estación ST-01
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con fila con vehiculo=P-002; tipo=PATINETE; destino=ST-01
  Origen: B-16

Escenario: [US-82] CA4 [E5-R3] devolución libre en Z-01 pone la zona en destino
  Dado u1 con préstamo FINALIZADO de P-002 con estacionDestinoId null y zonaId Z-01 (devolución libre)
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con fila con destino=Z-01
  Origen: B-17

Escenario: [US-82] CA5 [E5-R3] codigo con formato BC- y vehiculo con id de B-001
  Dado u1 con préstamo FINALIZADO de B-001 cuyo código es el del formato de e2-reservar
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con codigo cumple BC- más 4 cifras (por ejemplo BC-0001); codigo no es el id numérico solo; vehiculo=B-001 (id, no nombre)
  Origen: B-30

## [US-83] Fechas, minutos e importes del viaje exportado
Épica: E5 | Cubre: E5-R4 | Estimación: M | Depende de: e5-exportar-viajes | Change: e5-contenido-csv | Capacidad: exportacion | Estado-CR: -
Decisiones: D-100
Como USUARIO quiero ver las horas en hora de Madrid y los importes en euros con coma, para entender cuánto me costó cada viaje.

Escenario: [US-83] CA1 [E5-R4] inicio 08:10Z de diciembre sale 09:10
  Dado u1 con préstamo FINALIZADO cuyo inicio guardado es 2026-12-01T08:10:00Z (invierno, UTC+1)
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con inicio=2026-12-01T09:10
  Origen: B-18

Escenario: [US-83] CA2 [E5-R4] fin 10:00Z de julio sale 12:00
  Dado u1 con préstamo FINALIZADO cuyo fin guardado es 2026-07-15T10:00:00Z (verano, UTC+2)
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con fin=2026-07-15T12:00
  Origen: B-19

Escenario: [US-83] CA3 [E5-R4] patinete de 10 min con importe 2,00
  Dado u1 con préstamo FINALIZADO de patinete, 10 min, importeCent=200, recargoCent=0
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con importe_eur=2,00; recargo_eur=0,00; total_eur=2,00
  Origen: B-20

Escenario: [US-83] CA4 [E5-R4] bici excedida de 260 min con recargo 5,00
  Dado u1 con préstamo FINALIZADO excedido de bici, 4 h 20 min, importeCent=600, recargoCent=500
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con minutos=260; importe_eur=6,00; recargo_eur=5,00; total_eur=11,00
  Origen: B-21

Escenario: [US-83] CA5 [E5-R4] bici de 31 min con importe 0,50
  Dado u1 con préstamo FINALIZADO de bici, 31 min, importeCent=50, recargoCent=0
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con minutos=31; importe_eur=0,50; recargo_eur=0,00; total_eur=0,50
  Origen: B-22

Escenario: [US-83] CA6 [E5-R4] viaje sin cobro por incidencia GRAVE sale a 0,00
  Dado u1 con préstamo FINALIZADO sin cobro por incidencia GRAVE del titular (importeCent=0, recargoCent=0)
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv
  Entonces responde 200 con importe_eur=0,00; recargo_eur=0,00; total_eur=0,00
  Origen: B-23

## [US-84] Descargar mis viajes desde Mi cuenta
Épica: E5 | Cubre: E5-R6 | Estimación: M | Depende de: e5-exportar-viajes | Change: e5-web | Capacidad: web | Estado-CR: -
Decisiones: D-015, D-097, D-101
Como USUARIO (de cualquier rol) quiero un botón "Descargar mis viajes" en Mi cuenta para bajar mi historial sin buscar la URL.

Escenario: [US-84] CA1 [E5-R6] u1 ve el botón Descargar mis viajes en Mi cuenta
  Dado u1 con préstamos FINALIZADO, en "Mi cuenta"
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv (clic en el botón "Descargar mis viajes")
  Entonces responde 200 con botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u1
  Origen: B-26

Escenario: [US-84] CA2 [E5-R6] u4 OPERARIO ve el botón y descarga su CSV
  Dado u4 OPERARIO en "Mi cuenta"
  Cuando u4 hace GET /api/usuarios/u4/viajes.csv (clic en el botón "Descargar mis viajes")
  Entonces responde 200 con botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u4
  Origen: B-27

Escenario: [US-84] CA3 [E5-R6] u5 GESTOR ve el botón y descarga su CSV
  Dado u5 GESTOR en "Mi cuenta"
  Cuando u5 hace GET /api/usuarios/u5/viajes.csv (clic en el botón "Descargar mis viajes")
  Entonces responde 200 con botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u5
  Origen: B-28

Escenario: [US-84] CA4 [E5-R6] u1 sin viajes descarga solo la cabecera
  Dado u1 sin ningún préstamo FINALIZADO, en "Mi cuenta"
  Cuando u1 hace GET /api/usuarios/u1/viajes.csv (clic en el botón "Descargar mis viajes")
  Entonces responde 200 con botón "Descargar mis viajes" visible en Mi cuenta; se descarga solo la cabecera
  Origen: B-29

## Pendiente

- e5-contenido-csv (US-82 y US-83) se construirá después de E3, que aporta los importes. Por indicación de la persona no se añade E3 como dependencia: las dependencias de E5 siguen siendo nucleo y e2-reservar (más e5-exportar-viajes dentro de la épica). Los importes se toman de los valores guardados en el préstamo.
- e5-web (US-84) va en el carril de Sergio y depende de e5-exportar-viajes.

## Cobertura

| fila de requisitos | historia, escenario |
|---|---|
| B-01 | US-80 CA1 |
| B-02 | US-80 CA2 |
| B-03 | US-80 CA3 |
| B-04 | US-80 CA4 |
| B-05 | US-80 CA5 |
| B-06 | US-80 CA6 |
| B-07 | US-80 CA7 |
| B-08 | US-80 CA8 |
| B-09 | US-81 CA1 |
| B-10 | US-81 CA2 |
| B-11 | US-81 CA3 |
| B-12 | US-81 CA4 |
| B-13 | US-81 CA5 |
| B-14 | US-82 CA1 |
| B-15 | US-82 CA2 |
| B-16 | US-82 CA3 |
| B-17 | US-82 CA4 |
| B-18 | US-83 CA1 |
| B-19 | US-83 CA2 |
| B-20 | US-83 CA3 |
| B-21 | US-83 CA4 |
| B-22 | US-83 CA5 |
| B-23 | US-83 CA6 |
| B-24 | US-81 CA6 |
| B-25 | US-81 CA7 |
| B-26 | US-84 CA1 |
| B-27 | US-84 CA2 |
| B-28 | US-84 CA3 |
| B-29 | US-84 CA4 |
| B-30 | US-82 CA5 |
