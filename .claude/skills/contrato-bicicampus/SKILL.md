---
name: contrato-bicicampus
description: Contrato técnico de BiciCampus (stack, carpetas, arnés de test, errores, cabeceras, tiempo, importes y parámetros de negocio). Úsalo al diseñar, probar, implementar o revisar código de la API o de la web.
user-invocable: false
paths: apps/**
---

# Contrato técnico

## Stack (lo fija la organización)
Node 22, TypeScript estricto, Express 5 en :3001 con prefijo /api, SQLite con better-sqlite3 (apps/api/data/bicicampus.db, fuera de git; se carga con npm run seed), React + Vite en :5173 con proxy de /api, Vitest + Supertest, y en la web jsdom + Testing Library. Sin IA en el producto ni dependencias que ninguna task pida.

## Carpetas
- apps/api/src/domain/: reglas como funciones puras con la hora inyectada (now: Date). Sin Express ni SQL dentro.
- apps/api/src/routes/: HTTP, validación zod y traducción de errores.
- apps/api/src/domain/negocio.ts: cada valor de negocio una sola vez, con su etiqueta. Ejemplo: bateriaMinimaPct: 20, // [E1-R6] [E2-R5]
- apps/web/src/paginas/: pantallas. apps/web/src/estilo/: tokens.css y componentes base. apps/web/src/api.ts: el único cliente HTTP.

## Arnés (lo deja el change nucleo; solo se cambia con una task)
- apps/api/src/app.ts: crearApp({ db }) devuelve la app de Express.
- apps/api/src/db.ts: abrirDb(ruta). apps/api/src/seed.ts: sembrar(db).
- apps/api/src/arnes.ts: nuevaApp() devuelve { app, db }, con una base en memoria nueva y sembrada.
- apps/web/vitest.config.ts (jsdom) y apps/web/test/setup.ts (jest-dom).
- vitest.config.ts en la raíz, con un proyecto por app: `npx vitest run <fichero>` funciona desde la raíz.

## Errores
- El cuerpo es siempre { code, message }, con el code literal de la épica.
- Status:
  - según D-001: 422 para DESCRIPCION_INVALIDA, TIPO_NO_APLICABLE y FECHA_NO_PERMITIDA, y 409 para el resto;
  - 404 NO_ENCONTRADO (D-003), 422 PARAMETRO_INVALIDO (D-009), 500 ERROR_INTERNO sin detalles internos (D-006).
  Si decisiones.md dice otra cosa, manda decisiones.md.
- Orden: los parámetros (422) antes que el recurso (404), según D-013. En E2, la primera regla de la tabla que falla.

## Cabeceras
- X-Reloj: hora simulada en ISO con zona (2026-12-01T09:10:00+01:00). Solo se acepta fuera de producción (D-016).
- X-Usuario: usuario demo (u1 a u5). No hay login.

## Tiempo e importes
Europe/Madrid. Los minutos de préstamo se redondean hacia arriba. El "día natural" del tope es el de la devolución. Importes en céntimos enteros (importeCent, recargoCent), y en pantalla 1,50 €.

## Identificadores
Estaciones ST-01 a ST-09, bicis B-001 a B-060, patinetes P-001 a P-020, código de préstamo BC- más 4 caracteres en mayúsculas.

Fuentes: .claude/hints/stack-y-estandares.md, E0 y decisiones.md.
