## 1. Dominio
- [x] 1.1 `diaLocalMadrid(fecha)` (devuelve YYYY-MM-DD) en `apps/api/src/domain/tarifas.ts`, con `Intl.DateTimeFormat` y sin dependencias nuevas
- [x] 1.2 `tarifaBase(tipo, minutos, conBono)` en `tarifas.ts`: bici con minutos gratis y bloques de `bloqueMin` (`biciBonoGratisMin` si hay bono); patinete con `patineteDesbloqueoCent + minutos * patineteMinCent`
- [x] 1.3 `bonoVigente(bonos, diaInicio)` en `tarifas.ts`: el bono con `inicio <= día <= fin` (cadenas YYYY-MM-DD) o null
- [x] 1.4 `descuentoPlus(tarifa)` en `tarifas.ts`: `plusDescuentoPct` con mitades hacia arriba, solo patinete y solo PLUS
- [x] 1.5 `aplicarTope(importe, yaPagadoHoy)` en `tarifas.ts`: `min(importe, max(0, topeDiarioCent - yaPagadoHoy))`
- [x] 1.6 `calcularCobro(...)` en `tarifas.ts` que compone 1.2 a 1.5 más el recargo (`recargoCent` si `excedido`) y devuelve `{ importeCent, recargoCent, bonoAplicado, totalCent }`. Sustituir el stub `calcularImporte` de `extensiones.ts` por esta función (el punto de extensión se conserva para E4-R7)
- [x] 1.7 `politicaBloqueo(excesos, now)` real en `extensiones.ts` (D-104): `hasta` = máximo de `fin + bloqueoDias` de los excesos con otro anterior a menos de `ventanaExcesosDias` días (en ms, 720 h exactas no cuentan); `bloqueado = now < hasta`; sin bloqueo, `{ bloqueado: false, hasta: null }`

## 2. Datos
- [x] 2.1 `bonosDe(db, usuarioId)` en `db/prestamos-repo.ts`
- [x] 2.2 `importePagadoEnDia(db, usuarioId, dia)` en `db/prestamos-repo.ts`: suma de `importe_cent` de los FINALIZADO con `fin` en ese día local de Madrid
- [x] 2.3 `finalizarPrestamo` guarda también `importe_cent` y `recargo_cent`

## 3. API
- [x] 3.1 En `routes/prestamos.ts`, tras validar, calcular el cobro con 1.6 (bono según el día local de `inicio`, tope según el día local de la devolución) y guardarlo
- [x] 3.2 Calcular `bloqueo` con `politicaBloqueo` sobre `excesosDe` más el `fin` de este viaje si `excedido`, y devolverlo (`null` o `{ hasta }` en ISO UTC) junto con `importeCent`, `recargoCent`, `bonoAplicado` y `totalCent` en `prestamo`
- [x] 3.3 En `routes/vehiculos.ts`, añadir `importeCent: null` a `prestamo` en la respuesta de desbloquear
- [x] 3.4 Comprobar que `app.ts` usa por defecto la `politicaBloqueo` real (los tests de e2 que inyectan un doble siguen funcionando)
