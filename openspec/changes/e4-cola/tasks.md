## 1. Dominio
- [ ] 1.1 En `apps/api/src/domain/incidencias.ts`: `idPublico(n: number): string` (`INC-` más 3 dígitos) y `parsearId(texto): number | null` [E4-R9]
- [ ] 1.2 `ordenarCola(lista)`: GRAVE antes que LEVE, `creada` ascendente como instante (`Date`, no texto) y desempate por `id` ascendente [E4-R10]
- [ ] 1.3 `transicionValida(de, a)`: solo ABIERTA a EN_REPARACION y EN_REPARACION a RESUELTA; lanza `TRANSICION_INVALIDA` en el resto [E4-R9]
- [ ] 1.4 `ESTADOS_INCIDENCIA` (enum) y `exigirOperario(rol)` que lanza `ROL_NO_AUTORIZADO` [E4-R8]

## 2. Persistencia
- [ ] 2.1 En `apps/api/src/db/incidencias-repo.ts`: `rolDeUsuario(db, id)`, `listarIncidencias(db, estado?)`, `leerIncidencia(db, n)` y `cambiarEstado(db, n, estado)`

## 3. API
- [ ] 3.1 GET /api/incidencias en `apps/api/src/routes/incidencias.ts`: usuario, rol, `estado` con zod y 200 `{ incidencias }` ordenada [E4-R8] [E4-R10]
- [ ] 3.2 PATCH /api/incidencias/:id: usuario, rol, zod de `:id` y `estado`, 404, transición en una transacción y 200 `{ incidencia }` sin tocar el vehículo [E4-R8] [E4-R9]
- [ ] 3.3 Que el 201 de POST /api/vehiculos/:id/incidencias devuelva el `id` con formato `INC-nnn` y que `creadaEn` y `gravedad` sigan en el cuerpo [E4-R6]
