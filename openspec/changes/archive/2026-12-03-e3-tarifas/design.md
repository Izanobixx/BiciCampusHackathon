# Diseño del change e3-tarifas

## Endpoints
- POST /api/prestamos/:id/devolver (de e2-devolver): misma entrada y errores. En 200, `prestamo` añade `importeCent`, `recargoCent`, `bonoAplicado` (`"BASICO"`, `"PLUS"` o null) y `totalCent`; la respuesta añade `bloqueo`: null o `{ hasta }` (ISO UTC; ya con el exceso que se acaba de devolver). Se guardan `importe_cent` y `recargo_cent` en el préstamo, en la misma transacción.
- POST /api/vehiculos/:id/desbloquear (de e2-reservar): `prestamo.importeCent = null` mientras está EN_CURSO (D-103). No cambia nada más.
- reservar y desbloquear no cambian de contrato: `USUARIO_BLOQUEADO` (E2-R3) pasa a usar la `politicaBloqueo` real. No hay endpoints nuevos ni codes nuevos.

## Orden de validación
- Devolver: el de e2-devolver (422, 404, NO_ES_TITULAR, estación). El cobro se calcula solo con la devolución válida.
- Cobro, en este orden: minutos; tarifa base (bici o patinete); bono; tope diario sobre el importe; recargo aparte; total.
- Bono vigente: `desde <= día de inicio <= hasta`, en Europe/Madrid, sobre el día del préstamo `inicio` (B-16, B-18). Tope: suma de `importe_cent` de los FINALIZADO del usuario con `fin` en el día local de la devolución. PLUS: `⌊(tarifa·(100-pct)+50)/100⌋`, mitades hacia arriba (215 da 108).
- Bloqueo: la lista de excesos es la de `excesosDe` más el `fin` de este viaje si queda `excedido`. `hasta` = último `fin_i + bloqueoDias` con otro exceso anterior a menos de `ventanaExcesosDias` días en ms; `bloqueado` = `now < hasta`.

## Parámetros
- De `negocio.ts`: biciGratisMin, biciBonoGratisMin, bloqueMin, bloqueCent, patineteDesbloqueoCent, patineteMinCent, plusDescuentoPct, topeDiarioCent, excesoMin, recargoCent, excesosBloqueo, ventanaExcesosDias, bloqueoDias. No falta ninguno.

## Decisiones
- D-001, D-013, D-016, D-050, D-053 (orden bono, tope, recargo), D-072, D-074, D-075, D-077, D-103, D-104.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts`, X-Reloj en +01:00 y X-Usuario bastan. Para los escenarios de u3 y los de bloqueo NO se inyecta `politicaBloqueo`: se prueba la real (por defecto). No hay que ampliar el arnés.
- Préstamo de partida: INSERT en `prestamos` (`codigo`, `origen_id`, `inicio`, `estado='EN_CURSO'`) con `vehiculos.estado='EN_USO', estacion_id=NULL`, como e2-devolver. P-003 (ST-02, batería 92) para patinete y B-001 para bici.
- Bono: INSERT en `bonos` (`usuario_id`, `tipo` BASICO o PLUS, `inicio`, `fin` en YYYY-MM-DD). u2 (PLUS 15-nov a 14-dic) y u3 (BASICO caducado) vienen de la semilla; u1 no tiene bono.
- Cargos y excesos previos: INSERT de préstamos FINALIZADO con `fin`, `importe_cent`, `recargo_cent` y `excedido=1` según el escenario. u3 ya tiene sus dos excesos de la semilla (D-050).
- US-48 CA4 llama a POST /api/mantenimiento/ejecutar, que es de e2-mantenimiento: debe estar integrado antes del test. US-48 CA5 marca `excedido=1` por SQL.

## Fuera de alcance
- POST /api/usuarios/:id/bonos (e3-bonos) y GET /api/usuarios/:id/cuenta (e3-cuenta, E3-R8 y E3-R9: la fecha de fin y el total pagado hoy reutilizarán `bloqueo` y la suma de `importe_cent`).
- Recargo de devolución libre (CR1, D-053) e importe cero por incidencia GRAVE (E4-R7).
- Pantallas (D-078).
