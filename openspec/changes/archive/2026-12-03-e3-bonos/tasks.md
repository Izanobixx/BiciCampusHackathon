## 1. Dominio
- [x] 1.1 En `apps/api/src/domain/tarifas.ts`: `parsearFechaBono(s)` pura, que devuelve la fecha o null si no es `YYYY-MM-DD` de calendario real
- [x] 1.2 `finDeBono(desde)` pura: `desde` + (`bonoDias` - 1) días en UTC, formato `YYYY-MM-DD` (cruza de mes y de año)
- [x] 1.3 `solapaBono(nuevo, existentes)` pura: `desde <= fin && inicio <= hasta`, extremos incluidos
- [x] 1.4 `validarContratoBono(entrada, bonos, hoy)` que aplica el orden `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA`, `BONO_YA_ACTIVO` y devuelve el bono a crear
- [x] 1.5 Tests unitarios de 1.1 a 1.3 (2026-02-30, 2028-02-29, cruce de año, extremos del solape)

## 2. Datos
- [x] 2.1 En `apps/api/src/db/prestamos-repo.ts`: `crearBono(db, usuarioId, tipo, inicio, fin)` (reutilizar `bonosDe` para leer los existentes)

## 3. API
- [x] 3.1 POST /api/usuarios/:id/bonos en `apps/api/src/routes/usuarios.ts`, con zod para `tipo` y `desde`
- [x] 3.2 Acceso antes de validar el cuerpo (D-108): sin `req.usuario`, 422 `PARAMETRO_INVALIDO`; si `req.usuario` es distinto de `:id`, 409 `NO_ES_TITULAR` (también con `:id` inexistente)
- [x] 3.3 Calcular hoy con `diaLocalMadrid(req.now)` y llamar a `validarContratoBono`
- [x] 3.4 Responder 201 `{ bono: { tipo, desde, hasta } }` e insertar solo si todo es válido
