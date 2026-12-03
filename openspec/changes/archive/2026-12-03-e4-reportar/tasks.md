## 1. Dominio
- [x] 1.1 Crear `apps/api/src/domain/incidencias.ts` con los tipos `TipoIncidencia` y `Gravedad` y `gravedadDeTipo(tipo)` (FRENOS y PINCHAZO GRAVE, resto LEVE) [E4-R1]
- [x] 1.2 `validarDescripcion(valor: unknown): string` que recorta, cuenta caracteres y lanza `DESCRIPCION_INVALIDA` fuera de `descripcionMin` a `descripcionMax` o si no es texto [E4-R1]
- [x] 1.3 `diaNatural(fecha: Date): string` en Europe/Madrid (`Intl.DateTimeFormat`, sin dependencias nuevas) [E4-R4]
- [x] 1.4 `validarReporte(contexto, now)` como lista ordenada de validadores R2, R3, R4 con `TIPO_NO_APLICABLE`, `INCIDENCIA_DUPLICADA` y `LIMITE_INCIDENCIAS` [E4-R2] [E4-R3] [E4-R4]

## 2. Persistencia
- [x] 2.1 Crear `apps/api/src/db/incidencias-repo.ts` con `hayDuplicada(db, usuarioId, vehiculoId, tipo)` (ABIERTA o EN_REPARACION), `fechasDeUsuario(db, usuarioId)` y `crearIncidencia(db, ...)` con estado ABIERTA y `creada` en ISO UTC
- [x] 2.2 Reutilizar `leerVehiculo` de `prestamos-repo.ts` para el 404

## 3. API
- [x] 3.1 Crear `apps/api/src/routes/incidencias.ts` con POST /api/vehiculos/:id/incidencias: zod para `:id`, usuario y `tipo`; el cuerpo ausente se trata como `{}`
- [x] 3.2 Aplicar el orden de `design.md` dentro de una transacción y responder 201 con `{ incidencia, vehiculo }`
- [x] 3.3 Registrar el router en `crearApp` de `apps/api/src/app.ts`
