---
name: spec-bicicampus
description: Cómo escribir un change de OpenSpec en BiciCampus (delta de spec, design.md, tasks.md y proposal.md). Úsalo al crear o corregir openspec/changes/<change>/.
---

# Change de OpenSpec

## specs/<capacidad>/spec.md (delta)
    ## ADDED Requirements
    ### Requirement: [E2-R5] Batería mínima para reservar y desbloquear
    El sistema MUST rechazar reservar o desbloquear un patinete con batería menor que bateriaMinimaPct.

    #### Scenario: [US-21] CA1 [E2-R5] u1 no puede reservar P-018 con batería 19
    - **WHEN** u1 hace POST /api/vehiculos/P-018/reservar con P-018 al 19 % y el reloj a 2026-12-01 09:10
    - **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

- Un Requirement por regla (o por regla e historia, si la regla se reparte entre varios changes), siempre con SHALL o MUST.
- Un Scenario por cada escenario de las historias, con el título copiado tal cual (C4). Exactamente cuatro #.
- Capacidad = la de la historia: estaciones, prestamos, tarifas, incidencias, exportacion, web o nucleo.
- En un CR: MODIFIED con el requisito completo y REMOVED con **Reason:** (ver la skill modo-cambio).

## design.md (40 líneas como máximo)
Secciones fijas, en viñetas: Endpoints (o Pantallas, en -web), Orden de validación, Parámetros (nombres de negocio.ts, nunca números), Decisiones, Arnés de test, Fuera de alcance.
- Orden de validación: los parámetros (422) antes que el recurso (404), según D-013. En E2, el orden de la tabla de reglas.
- Arnés de test: cómo fijan los tests la hora (X-Reloj), el usuario (X-Usuario) y los datos (semilla, o datos creados en el propio test). Si hace falta algo que todavía no existe, va como task.

## tasks.md
    ## 1. Dominio
    - [ ] 1.1 Función pura puedeReservar(vehiculo, usuario, now) en apps/api/src/domain/prestamos.ts
    ## 2. API
    - [ ] 2.1 POST /api/vehiculos/:id/reservar con validación zod
- Tareas pequeñas, ordenadas y comprobables. Sin tareas de tests de aceptación ni de validar la spec.

## proposal.md
Por qué, qué cambia, historias y reglas que cubre, impacto en otras capacidades. Media página como máximo.

## Antes de terminar
openspec validate <change> --strict, hasta que pase (3 intentos como máximo).

Fuente: documentación de OpenSpec (formato delta).
