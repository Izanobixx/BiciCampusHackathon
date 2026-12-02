---
name: tests-aceptacion
description: Cómo escribir y revisar los tests de aceptación de BiciCampus (API con Supertest y web con Testing Library) usando el arnés del núcleo. Úsalo al rellenar o revisar apps/api/test/aceptacion/ o apps/web/test/aceptacion/.
user-invocable: false
---

# Tests de aceptación

## Reglas que no se negocian
- Un it por escenario, con el título idéntico (formato C4: "[US-n] CAk [Ex-Rm] <descripción>" o "[NUCLEO-n] <descripción>"; lo comprueba el CI). Puedes añadir imports, beforeEach y funciones auxiliares; nunca cambiar, borrar ni añadir un it.
- El test es un oráculo independiente: valores literales de la épica y de las decisiones. No importes negocio.ts.
- La salida del test que falla es lo único que ve el programador, porque no abre los ficheros de test. Comprueba valores concretos: toBe o toEqual sobre el campo exacto (res.status, res.body.code, res.body.importeCent), nunca toBeTruthy sobre un objeto entero. Así un fallo muestra el escenario, el valor esperado y el valor recibido.
- Comprueba el resultado completo: status, body.code y los valores. Si el escenario dice que algo "sigue" o "pasa a" un estado, compruébalo después con una consulta.
- Rojo por la razón correcta: tiene que faltar comportamiento (también vale un módulo que el change todavía tiene que crear), no un import mal escrito a algo que ya existe.

## API: arnés del núcleo
    import { describe, it, expect } from 'vitest';
    import request from 'supertest';
    import { nuevaApp } from '../../src/arnes';

    it('[US-21] CA1 [E2-R5] u1 no puede reservar P-018 con batería 19', async () => {
      const { app } = nuevaApp();   // base en memoria nueva y sembrada
      const res = await request(app)
        .post('/api/vehiculos/P-018/reservar')
        .set('X-Reloj', '2026-12-01T09:10:00+01:00')
        .set('X-Usuario', 'u1');
      expect(res.status).toBe(409);
      expect(res.body.code).toBe('BATERIA_INSUFICIENTE');
    });

- El esqueleto solo importa describe e it: añade expect, request y lo que uses, y pon async en el it si lo necesita.
- Estados que la semilla no tiene: créalos dentro del test, con la API y X-Reloj si son pocas llamadas, o con la db que devuelve nuevaApp(). Nunca editando la semilla.

## Web: jsdom y Testing Library
- Renderiza la página que nombra design.md (apps/web/src/paginas/...). Simula fetch con vi.stubGlobal('fetch', ...) usando los datos de los ejemplos.
- Busca como lo haría una persona: getByRole, getByLabelText, getByText. Nada de selectores CSS.
- Comprueba lo que se ve: textos, cifras con formato (1,50 €) y los estados de carga, vacío y error.

## Si falta algo en el arnés
Pon "// SUPUESTO-ARNÉS: <qué y con qué firma>" al principio del fichero y avísalo en tu mensaje final (OK_CON_SUPUESTOS).

## En un change cr
Quita de los ficheros de changes anteriores los it de los escenarios que el CR modifica o elimina. El fichero del change cr lleva los escenarios nuevos y los modificados. Es la única vez que tocas tests de otro change.

## Al revisar
Un test que no puede fallar (sin expect, o que comprueba lo mismo que él mismo prepara) es un hallazgo ALTA. Un test que solo comprueba que algo existe (toBeTruthy) y no dice qué valor esperaba también.
