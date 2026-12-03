# exportacion Specification

## Purpose

TBD - created by archiving change e5-exportar-viajes. Update Purpose after archive.

## Requirements

### Requirement: [E5-R1] Solo el titular descarga sus viajes terminados, el más reciente primero
El sistema MUST ofrecer GET /api/usuarios/:id/viajes.csv con solo los préstamos `FINALIZADO` de `:id`, por `fin` descendente y, a igual `fin`, por `id` descendente (D-097). Solo el titular MUST poder pedirlo: un `X-Usuario` válido distinto de `:id` (también OPERARIO o GESTOR, o un `:id` inexistente) da 409 `NO_ES_TITULAR`. Sin `X-Usuario` o fuera de u1 a u5, da 422 `PARAMETRO_INVALIDO`, que se comprueba antes (D-013). Un rechazo no devuelve filas.

#### Scenario: [US-80] CA1 [E5-R1] u3 descarga sus 2 viajes, el más reciente primero
- **WHEN** u3 tiene dos préstamos FINALIZADO de B-001 devueltos el 2-nov y el 20-nov a las 12:00 (ST-01 a ST-01), u2 también tiene préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con filas de datos=2; primera fila fin=2026-11-20T12:00; segunda fila fin=2026-11-02T12:00; ninguna fila de u2

#### Scenario: [US-80] CA2 [E5-R1] u1 no puede descargar los viajes de u3
- **WHEN** u3 tiene dos préstamos FINALIZADO y u1 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA3 [E5-R1] u4 OPERARIO no puede descargar los viajes de u3
- **WHEN** u4 es OPERARIO, u3 tiene dos préstamos FINALIZADO y u4 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA4 [E5-R1] el préstamo EN_CURSO de P-002 no aparece
- **WHEN** u1 tiene un préstamo FINALIZADO de B-001 y otro EN_CURSO de P-002 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con filas de datos=1; fila de B-001 presente; fila de P-002 ausente

#### Scenario: [US-80] CA5 [E5-R1] sin cabecera X-Usuario da PARAMETRO_INVALIDO
- **WHEN** u1 existe y se hace GET /api/usuarios/u1/viajes.csv sin cabecera X-Usuario
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se devuelve ninguna fila

#### Scenario: [US-80] CA6 [E5-R1] X-Usuario u9 da PARAMETRO_INVALIDO
- **WHEN** se hace GET /api/usuarios/u1/viajes.csv con X-Usuario: u9 (fuera de u1 a u5)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se devuelve ninguna fila

#### Scenario: [US-80] CA7 [E5-R1] u1 pide los viajes de u9 que no existe
- **WHEN** u9 no existe y u1 hace GET /api/usuarios/u9/viajes.csv
- **THEN** responde 409 con code `NO_ES_TITULAR` y no se devuelve ninguna fila

#### Scenario: [US-80] CA8 [E5-R1] mismo fin 2026-11-10T12:00 desempata por id descendente
- **WHEN** u1 tiene dos préstamos FINALIZADO con el mismo fin 2026-11-10T12:00, A con id menor y B con id mayor, y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con primera fila=B (id mayor); segunda fila=A (id menor)

### Requirement: [E5-R2] Formato del fichero CSV y descarga
El sistema MUST devolver el CSV en UTF-8 con BOM (bytes `EF BB BF`), campos separados por `;` y toda línea terminada en `\r\n`, incluida la última (D-098). La primera línea es la cabecera y después va una línea por viaje. La respuesta lleva `Content-Type: text/csv; charset=utf-8` y `Content-Disposition: attachment; filename="viajes.csv"`. Un campo con `;`, `"` o salto de línea va entre comillas dobles, con la `"` duplicada (RFC 4180).

#### Scenario: [US-81] CA1 [E5-R2] el cuerpo empieza con BOM UTF-8
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con primeros bytes del cuerpo=EF BB BF; texto en UTF-8

#### Scenario: [US-81] CA2 [E5-R2] líneas con \r\n y campos con ;
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con líneas separadas por \r\n; campos separados por ;

#### Scenario: [US-81] CA3 [E5-R2] cabecera más 2 filas son 3 líneas
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con primera línea=cabecera; líneas totales=3 (cabecera y 2 filas)

#### Scenario: [US-81] CA4 [E5-R2] el cuerpo termina con \r\n tras la última fila
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con el cuerpo termina con \r\n tras la última fila

#### Scenario: [US-81] CA5 [E5-R2] cabeceras Content-Type y Content-Disposition
- **WHEN** u3 tiene dos préstamos FINALIZADO y u3 hace GET /api/usuarios/u3/viajes.csv
- **THEN** responde 200 con Content-Type=text/csv; charset=utf-8; Content-Disposition=attachment; filename="viajes.csv"

### Requirement: [E5-R5] Sin viajes terminados se devuelve solo la cabecera
El sistema MUST responder 200, y no un error, cuando el titular no tiene préstamos `FINALIZADO`: el cuerpo es el BOM y la cabecera terminada en `\r\n`, con cero filas de datos (D-097, D-098). Un préstamo `EN_CURSO` no cuenta como viaje.

#### Scenario: [US-81] CA6 [E5-R5] u1 sin préstamos FINALIZADO recibe solo la cabecera
- **WHEN** u1 no tiene ningún préstamo FINALIZADO y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con cuerpo=BOM y cabecera; filas de datos=0; la cabecera termina con \r\n

#### Scenario: [US-81] CA7 [E5-R5] u1 solo con un préstamo EN_CURSO de B-001 recibe solo la cabecera
- **WHEN** u1 solo tiene un préstamo EN_CURSO de B-001 y u1 hace GET /api/usuarios/u1/viajes.csv
- **THEN** responde 200 con cuerpo=BOM y cabecera; filas de datos=0
