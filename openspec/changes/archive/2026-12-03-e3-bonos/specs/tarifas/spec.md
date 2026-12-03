## ADDED Requirements

### Requirement: [E3-R6] Contratar un bono de 30 días
El sistema MUST contratar un bono con `POST /api/usuarios/:id/bonos` `{ tipo, desde }` (D-105). `tipo` MUST ser `BASICO` o `PLUS` y `desde` una fecha `YYYY-MM-DD` real; si no, 422 `PARAMETRO_INVALIDO`. `desde` anterior a hoy (Europe/Madrid; hoy vale a cualquier hora) MUST dar 422 `FECHA_NO_PERMITIDA`, y gana `PARAMETRO_INVALIDO`. `hasta` MUST ser `desde` más `bonoDias` menos 1 días. El éxito MUST dar 201 con `bono`; un error no MUST crear bono.

#### Scenario: [US-50] CA1 [E3-R6] u1 contrata PLUS desde 2026-12-01
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA2 [E3-R6] u1 contrata PLUS desde 2026-12-02
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-02} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-02 y hasta=2026-12-31

#### Scenario: [US-50] CA3 [E3-R6] u1 contrata PLUS desde 2026-12-15 y acaba en 2027
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-15} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-15 y hasta=2027-01-13

#### Scenario: [US-50] CA4 [E3-R6] u1 no puede contratar con desde anterior a hoy
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-11-30} con X-Reloj 2026-12-01 10:00
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u1 sigue sin bono

#### Scenario: [US-50] CA5 [E3-R6] u1 contrata con desde igual a hoy a las 23:59
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 23:59 (desde = hoy a cualquier hora)
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA6 [E3-R6] u1 contrata con desde igual a hoy a las 00:00
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 00:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-50] CA7 [E3-R6] u1 no puede contratar con desde de ayer tras el cambio de día
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-02 00:00 (cambio de día natural en Europe/Madrid)
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u1 sigue sin bono

#### Scenario: [US-51] CA1 [E3-R6] u1 no contrata con tipo BONO_PLUS
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: BONO_PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (el valor de tipo es BASICO o PLUS)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA2 [E3-R6] u1 no contrata con tipo ANUAL
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: ANUAL, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (tipo desconocido)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA3 [E3-R6] u1 no contrata sin tipo
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (tipo ausente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA4 [E3-R6] u1 no contrata sin desde
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS} con X-Reloj 2026-12-01 10:00 (desde ausente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA5 [E3-R6] u1 no contrata con fecha 01/12/2026
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: "01/12/2026"} con X-Reloj 2026-12-01 10:00 (formato distinto de YYYY-MM-DD)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA6 [E3-R6] u1 no contrata con fecha inexistente 2026-02-30
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {tipo: PLUS, desde: 2026-02-30} con X-Reloj 2026-12-01 10:00 (fecha inexistente)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA7 [E3-R6] gana PARAMETRO_INVALIDO sobre FECHA_NO_PERMITIDA
- **WHEN** u1 no tiene bono y hace POST /api/usuarios/u1/bonos {desde: 2026-11-30} con X-Usuario u1 y X-Reloj 2026-12-01 10:00 (titular; tipo ausente y desde anterior a hoy)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u1 sigue sin bono

#### Scenario: [US-51] CA8 [E3-R6] gana PARAMETRO_INVALIDO sobre solape y fecha pasada
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-11-30} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; tipo desconocido, desde anterior a hoy y solapado a la vez)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

### Requirement: [E3-R7] Un bono nuevo no puede solapar con otro
El sistema MUST rechazar con 409 `BONO_YA_ACTIVO` contratar un bono cuyo periodo `desde` a `hasta` (ambos incluidos) coincida en algún día con el de otro bono del mismo usuario, vigente, futuro o con un día en común. Un bono ya caducado MUST NOT impedir contratar. Con error no MUST crearse ningún bono. La precedencia al contratar (D-105) MUST ser `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA` y después `BONO_YA_ACTIVO`.

#### Scenario: [US-52] CA1 [E3-R7] u2 no contrata BASICO desde 2026-12-10 con PLUS vigente
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-10} con X-Reloj 2026-12-01 10:00
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA2 [E3-R7] u2 no contrata BASICO desde el último día del bono vigente
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-14} con X-Reloj 2026-12-01 10:00 (último día del bono vigente, hasta incluido)
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA3 [E3-R7] u2 contrata BASICO desde el día siguiente al fin del bono
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-12-15} con X-Reloj 2026-12-01 10:00 (día siguiente, sin solape)
- **THEN** responde 201 con bono tipo=BASICO, desde=2026-12-15 y hasta=2027-01-13

#### Scenario: [US-52] CA4 [E3-R7] u3 contrata PLUS con el BONO_BASICO caducado
- **WHEN** u3 tiene BONO_BASICO del 2026-11-01 al 2026-11-30 (caducado) y hace POST /api/usuarios/u3/bonos {tipo: PLUS, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00
- **THEN** responde 201 con bono tipo=PLUS, desde=2026-12-01 y hasta=2026-12-30

#### Scenario: [US-52] CA5 [E3-R7] u1 no contrata si su periodo solapa con un bono futuro
- **WHEN** u1 tiene BONO_PLUS contratado del 2026-12-20 al 2027-01-18 (aún no vigente) y hace POST /api/usuarios/u1/bonos {tipo: BASICO, desde: 2026-12-01} con X-Reloj 2026-12-01 10:00 (hasta 2026-12-30 solapa con el existente)
- **THEN** responde 409 con code `BONO_YA_ACTIVO` y u1 sigue con un único bono PLUS del 2026-12-20 al 2027-01-18

#### Scenario: [US-52] CA6 [E3-R7] gana FECHA_NO_PERMITIDA sobre BONO_YA_ACTIVO
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: BASICO, desde: 2026-11-30} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; desde anterior a hoy y solapado)
- **THEN** responde 422 con code `FECHA_NO_PERMITIDA` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14

#### Scenario: [US-52] CA7 [E3-R7] gana PARAMETRO_INVALIDO sobre BONO_YA_ACTIVO
- **WHEN** u2 tiene BONO_PLUS del 2026-11-15 al 2026-12-14 y hace POST /api/usuarios/u2/bonos {tipo: ANUAL, desde: 2026-12-10} con X-Usuario u2 y X-Reloj 2026-12-01 10:00 (titular; tipo desconocido y solapado)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y u2 sigue con un único bono PLUS del 2026-11-15 al 2026-12-14
