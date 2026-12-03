# impl e2-web
Tasks hechas: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 5.1, 5.2
Ficheros: apps/api/src/routes/vehiculos.ts, apps/api/src/routes/prestamos.ts, apps/api/src/db/prestamos-repo.ts, apps/api/test/unit/lectura-web.test.ts, apps/web/src/api.ts, apps/web/src/formato.ts, apps/web/src/Sesion.tsx, apps/web/src/App.tsx, apps/web/src/paginas/FichaVehiculo.tsx, apps/web/src/paginas/Paneles.tsx, apps/web/src/paginas/TarjetaVehiculo.tsx, apps/web/src/paginas/comun.tsx, apps/web/src/paginas/paginas.css, apps/web/src/estilo/FilaDocks.css, apps/web/test/unit/formato.test.ts
Parámetros añadidos a negocio.ts: ninguno (reservaMin ya existía; REFRESCO_MS es constante de la web)
Decisiones aplicadas: D-001, D-003, D-013, D-020 a D-029, D-073, D-075, D-079, D-080
Supuestos de arnés implementados: ninguno
Desviaciones: el arnés del test devuelve `minutos` en la raíz de la respuesta de devolver, mientras que la API real (e2-devolver) lo devuelve en `prestamo.minutos`. La web lee `prestamo.minutos ?? minutos` para cubrir ambos; conviene revisar la spec o el arnés.
Capturas: generadas en docs/trabajo/capturas/e2-web/ (/estaciones, /vehiculos/P-004, /vehiculos/P-018). Revisadas ficha de P-018 en escritorio y P-004 en móvil; corregida la píldora de estado, que se estiraba. El andén a 390 px (5.2) lo cubre una media query a 600 px (.36 y .32); no está comprobado en captura porque las rutas pedidas no muestran andén.
vitest (change): Tests  36 passed (36)
npm test: # fail 0
