## 1. Monorepo
- [x] 1.1 `package.json` raíz con workspaces `apps/api` y `apps/web` y los scripts `dev`, `build`, `seed`, `test` y `test:sistema` (este último ya existe; conservarlo)
- [x] 1.2 `apps/api/package.json` y `tsconfig.json` estricto: Node 22, Express 5, better-sqlite3, zod; en desarrollo tsx, vitest, supertest y tipos; scripts `dev`, `test`, `build`, `seed`
- [x] 1.3 `apps/api/data/` fuera de git (comprobar `.gitignore`)

## 2. Dominio
- [x] 2.1 `apps/api/src/domain/negocio.ts` con los 23 valores de nucleo.md, cada uno con su etiqueta `[Ex-Rn]` en la misma línea
- [x] 2.2 `apps/api/src/domain/extensiones.ts` con `politicaBloqueo(excesos, now)` (no bloquea), `calcularImporte(prestamo, contexto, now)` (0 y 0) y `estadoAlDevolver(vehiculo, incidenciasGravesAbiertas)` (`DISPONIBLE`)
- [x] 2.3 Tests unitarios de las tres funciones por defecto

## 3. Base de datos y semilla
- [x] 3.1 `src/db/conexion.ts`: abrir `apps/api/data/bicicampus.db` y crear el esquema (usuarios, bonos, estaciones, vehiculos, incidencias, prestamos, reservas)
- [x] 3.2 `src/db/seed.ts`: `sembrar(db)` carga usuarios, bonos, 9 estaciones, 80 vehículos con sus baterías, la incidencia sobre B-060 y los dos préstamos excedidos de u3 (D-050, inicio antes de las 08:00)
- [x] 3.3 `src/db/seed-cli.ts` y script `seed`: borra y recrea el fichero y llama a `sembrar`

## 4. API
- [x] 4.1 `src/errors.ts`: catálogo code a status y clase `ErrorNegocio`
- [x] 4.2 Middleware de reloj: X-Reloj con zod, solo si `NODE_ENV` no es production; 422 `PARAMETRO_INVALIDO` si no se interpreta; `req.now`
- [x] 4.3 Middleware de usuario: X-Usuario u1 a u5 con zod; 422 `PARAMETRO_INVALIDO` si no es válido; `req.usuario`
- [x] 4.4 `src/routes/salud.ts`: GET /api/salud
- [x] 4.5 Manejadores finales: 404 `NO_ENCONTRADO` y 500 `ERROR_INTERNO` sin detalles
- [x] 4.6 Factoría `crearApp(db)` en `src/app.ts` y arranque en `src/index.ts` (puerto 3001)

## 5. Arnés de test de la API
- [x] 5.1 Configurar vitest en `apps/api` para que localice `test/aceptacion/*.test.ts`; los tests crean una base `:memory:` con `sembrar(db)` y la app con `crearApp(db)`

## 6. Web vacía
- [x] 6.1 `apps/web` con React, Vite y TypeScript estricto; proxy de `/api` a `:3001`; puerto 5173
- [x] 6.2 `App` con solo el título "BiciCampus"
- [x] 6.3 Vitest con `jsdom` y `@testing-library/react` en el bloque `test` de `vite.config.ts` y script `test` con `vitest run`
- [x] 6.4 Test de humo `apps/web/test/humo.test.tsx`: renderiza `App` y comprueba el título con `getByRole`
- [x] 6.5 No crear nada dentro de `apps/web/src/estilo/`
