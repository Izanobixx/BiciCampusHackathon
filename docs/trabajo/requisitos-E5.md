# Requisitos E5

| regla | actor | dado | cuando | status | code | efectos | parametros | decision | origen |
|---|---|---|---|---|---|---|---|---|---|
| E5-R1 | u3 | u3 con dos préstamos FINALIZADO de B-001 devueltos el 2-nov y el 20-nov a las 12:00 (ST-01 a ST-01); u2 también tiene préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | filas de datos=2; primera fila fin=2026-11-20T12:00; segunda fila fin=2026-11-02T12:00; ninguna fila de u2 | - | D-050, D-097 | B-01 |
| E5-R1 | u1 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 409 | NO_ES_TITULAR | no se devuelve ninguna fila | - | D-097 | B-02 |
| E5-R1 | u4 | u4 OPERARIO; u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 409 | NO_ES_TITULAR | no se devuelve ninguna fila | - | D-097 | B-03 |
| E5-R1 | u1 | u1 con un préstamo FINALIZADO de B-001 y otro EN_CURSO de P-002 | GET /api/usuarios/u1/viajes.csv | 200 | - | filas de datos=1; fila de B-001 presente; fila de P-002 ausente | - | D-097 | B-04 |
| E5-R1 | - | u1 existe; petición sin cabecera X-Usuario | GET /api/usuarios/u1/viajes.csv sin cabecera X-Usuario | 422 | PARAMETRO_INVALIDO | no se devuelve ninguna fila | - | D-097 | B-05 |
| E5-R1 | - | cabecera X-Usuario=u9 (fuera de u1 a u5) | GET /api/usuarios/u1/viajes.csv con X-Usuario: u9 | 422 | PARAMETRO_INVALIDO | no se devuelve ninguna fila | - | D-097 | B-06 |
| E5-R1 | u1 | u9 no existe | GET /api/usuarios/u9/viajes.csv | 409 | NO_ES_TITULAR | no se devuelve ninguna fila | - | D-097 | B-07 |
| E5-R1 | u1 | u1 con dos préstamos FINALIZADO con el mismo fin 2026-11-10T12:00: A con id menor y B con id mayor | GET /api/usuarios/u1/viajes.csv | 200 | - | primera fila=B (id mayor); segunda fila=A (id menor) | - | D-097 | B-08 |
| E5-R2 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | primeros bytes del cuerpo=EF BB BF; texto en UTF-8 | - | D-098 | B-09 |
| E5-R2 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | líneas separadas por \r\n; campos separados por ; | - | D-098 | B-10 |
| E5-R2 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | primera línea=cabecera; líneas totales=3 (cabecera y 2 filas) | - | D-098 | B-11 |
| E5-R2 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | el cuerpo termina con \r\n tras la última fila | - | D-098 | B-12 |
| E5-R2 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | Content-Type=text/csv; charset=utf-8; Content-Disposition=attachment; filename="viajes.csv" | - | D-098 | B-13 |
| E5-R3 | u3 | u3 con dos préstamos FINALIZADO | GET /api/usuarios/u3/viajes.csv | 200 | - | cabecera=codigo;vehiculo;tipo;origen;destino;inicio;fin;minutos;importe_eur;recargo_eur;total_eur | - | - | B-14 |
| E5-R3 | u3 | u3 con préstamo FINALIZADO del 20-nov: B-001, ST-01 a ST-01, fin 12:00, excedido | GET /api/usuarios/u3/viajes.csv | 200 | - | primera fila con 11 campos; codigo=BC- seguido del id del préstamo con 4 cifras (BC-0001 si el id es 1); vehiculo=B-001; tipo=BICI; origen=ST-01; destino=ST-01; fin=2026-11-20T12:00; recargo_eur=5,00 | - | D-050, D-099, D-102 | B-15 |
| E5-R3 | u1 | u1 con préstamo FINALIZADO de P-002 (patinete) devuelto en estación ST-01 | GET /api/usuarios/u1/viajes.csv | 200 | - | fila con vehiculo=P-002; tipo=PATINETE; destino=ST-01 | - | D-099, D-102 | B-16 |
| E5-R3 | u1 | u1 con préstamo FINALIZADO de P-002 con estacionDestinoId null y zonaId Z-01 (devolución libre) | GET /api/usuarios/u1/viajes.csv | 200 | - | fila con destino=Z-01 | - | D-060, D-099 | B-17 |
| E5-R3 | u1 | u1 con préstamo FINALIZADO de B-001 cuyo código es el del formato de e2-reservar | GET /api/usuarios/u1/viajes.csv | 200 | - | codigo cumple BC- más 4 cifras (por ejemplo BC-0001); codigo no es el id numérico solo; vehiculo=B-001 (id, no nombre) | - | D-102 | B-30 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO cuyo inicio guardado es 2026-12-01T08:10:00Z (invierno, UTC+1) | GET /api/usuarios/u1/viajes.csv | 200 | - | inicio=2026-12-01T09:10 | - | D-100 | B-18 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO cuyo fin guardado es 2026-07-15T10:00:00Z (verano, UTC+2) | GET /api/usuarios/u1/viajes.csv | 200 | - | fin=2026-07-15T12:00 | - | D-100 | B-19 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO de patinete, 10 min, importeCent=200, recargoCent=0 | GET /api/usuarios/u1/viajes.csv | 200 | - | importe_eur=2,00; recargo_eur=0,00; total_eur=2,00 | - | - | B-20 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO excedido de bici, 4 h 20 min, importeCent=600, recargoCent=500 | GET /api/usuarios/u1/viajes.csv | 200 | - | minutos=260; importe_eur=6,00; recargo_eur=5,00; total_eur=11,00 | - | - | B-21 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO de bici, 31 min, importeCent=50, recargoCent=0 | GET /api/usuarios/u1/viajes.csv | 200 | - | minutos=31; importe_eur=0,50; recargo_eur=0,00; total_eur=0,50 | - | - | B-22 |
| E5-R4 | u1 | u1 con préstamo FINALIZADO sin cobro por incidencia GRAVE del titular (importeCent=0, recargoCent=0) | GET /api/usuarios/u1/viajes.csv | 200 | - | importe_eur=0,00; recargo_eur=0,00; total_eur=0,00 | - | - | B-23 |
| E5-R5 | u1 | u1 sin ningún préstamo FINALIZADO | GET /api/usuarios/u1/viajes.csv | 200 | - | cuerpo=BOM y cabecera; filas de datos=0; la cabecera termina con \r\n | - | D-097, D-098 | B-24 |
| E5-R5 | u1 | u1 solo con un préstamo EN_CURSO de B-001 | GET /api/usuarios/u1/viajes.csv | 200 | - | cuerpo=BOM y cabecera; filas de datos=0 | - | D-097 | B-25 |
| E5-R6 | u1 | u1 con préstamos FINALIZADO, en "Mi cuenta" | GET /api/usuarios/u1/viajes.csv (clic en el botón "Descargar mis viajes") | 200 | - | botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u1 | - | D-101 | B-26 |
| E5-R6 | u4 | u4 OPERARIO en "Mi cuenta" | GET /api/usuarios/u4/viajes.csv (clic en el botón "Descargar mis viajes") | 200 | - | botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u4 | - | D-101 | B-27 |
| E5-R6 | u5 | u5 GESTOR en "Mi cuenta" | GET /api/usuarios/u5/viajes.csv (clic en el botón "Descargar mis viajes") | 200 | - | botón "Descargar mis viajes" visible en Mi cuenta; descarga el CSV de u5 | - | D-101 | B-28 |
| E5-R6 | u1 | u1 sin ningún préstamo FINALIZADO, en "Mi cuenta" | GET /api/usuarios/u1/viajes.csv (clic en el botón "Descargar mis viajes") | 200 | - | botón "Descargar mis viajes" visible en Mi cuenta; se descarga solo la cabecera | - | D-101, D-097 | B-29 |

## Huecos señalados por los analistas (revisar antes de sellar)

- (ninguno)
