# impl e1-web
Tasks hechas: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1
Ficheros: apps/web/src/{App.tsx, api.ts}, apps/web/src/estilo/{tokens.css, global.css, FilaDocks.tsx, FilaDocks.css, PaginaEstilo.tsx, PaginaEstilo.css}, apps/web/src/paginas/{comun.tsx, Estaciones.tsx, TarjetaVehiculo.tsx, BuscadorVehiculos.tsx, paginas.css}, apps/web/test/unit/FilaDocks.test.tsx
Parámetros añadidos a negocio.ts: ninguno
Decisiones aplicadas: D-001, D-003, D-009, D-013, D-031, D-033, D-035
Supuestos de arnés implementados: ninguno
Desviaciones: las pestañas de la barra se mantienen por debajo de 1000px (diseno.md §6 las quita) para poder navegar en móvil. La marca de la barra es un h2 para no romper test/humo.test.tsx.
Corrección tras la PUERTA VISUAL (API con e1-derivados, ya devuelve reservable y bateriaBaja):
- Andén: ya dibujaba capacidad docks (ST-08: 16, con 7 ocupados y 9 libres) en filas de 8, pero la fila trasera quedaba oculta tras los vehículos y sin números. Ahora las losas de dos filas (clase filas-2) separan las filas (72px) y se escalan (0.9 en escritorio, 0.48 en móvil) para que quepan; se ven los docks 1 a 16 con su número.
- Batería baja: VehiculoDock admite bateriaBaja; el dock de un patinete libre con batería baja tiene luz roja fija (luz-bateria-baja). La tarjeta muestra la píldora roja "Batería baja" en lugar de "Libre" (la etiqueta suelta duplicada se quitó); "No reservable" se mantiene.
- Capturas regeneradas con: node scripts/capturas.mjs e1-web /estaciones /estaciones/ST-08 /vehiculos y revisadas (escritorio y móvil). Las capturas de móvil salen de 696px de ancho en vez de 390: ya ocurría antes de este cambio y no se ha investigado.
vitest (change): Tests  22 passed (22)
npm test: # fail 0
