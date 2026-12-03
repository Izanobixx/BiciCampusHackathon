## 1. Estilo
- [ ] 1.1 Reescribir `apps/web/src/estilo/tokens.css` con la lista de docs/diseno.md §2 y las fuentes de §3 (`@fontsource`), y el CSS global con `.vidrio`, `--muelle` y `prefers-reduced-motion`
- [ ] 1.2 Reescribir `FilaDocks.tsx` y `FilaDocks.css` como andén isométrico (§7.3): props `nombre`, `capacidad`, `vehiculos`, `role="group"` con el aria-label de §9, hasta 8 docks por fila
- [ ] 1.3 Actualizar `apps/web/test/unit/FilaDocks.test.tsx` al nuevo aria-label (lógica pura de la descripción)
- [ ] 1.4 Actualizar `PaginaEstilo.tsx` y `PaginaEstilo.css` para mostrar los componentes de §7 con datos de la semilla

## 2. Cliente y rutas
- [ ] 2.1 `src/api.ts`: `fetch` de `/api/estaciones`, `/api/estaciones/:id` y `/api/vehiculos` con `X-Usuario: u1`; error como `{ code }` y fallo de red como `ERROR_INTERNO`
- [ ] 2.2 Rutas en `App.tsx` con `location.pathname`, `popstate` y `history.pushState`; barra superior con pestañas Estaciones y Vehículos

## 3. Pantallas
- [ ] 3.1 `ListadoEstaciones` con carga, vacío y error, las filas de la sección Pantallas del diseño (`li` con nombre accesible) y el botón `Ver <nombre>`
- [ ] 3.2 Componente de resumen de estación (bicis, patinetes, `Docks libres N`, píldora de semáforo con texto) compartido por la fila y el detalle
- [ ] 3.3 `TarjetaVehiculo` con nombre accesible (el id), estado en palabra, batería y los textos "Batería baja" y "No reservable" según la API
- [ ] 3.4 `DetalleEstacion` con el resumen, `FilaDocks` y la lista "Vehículos aquí"; aviso `NO_ENCONTRADO` con enlace "Ver estaciones"
- [ ] 3.5 `BuscadorVehiculos` con los cuatro controles etiquetados, consulta al cambiar uno, descarte de respuestas viejas por contador, total, lista "Resultados", vacío y aviso `PARAMETRO_INVALIDO`

## 4. Revisión visual
- [ ] 4.1 `node scripts/capturas.mjs e1-web /estaciones /estaciones/ST-08 /vehiculos` y comparar con la maqueta (docs/diseno.md §12); `grep` de colores sueltos fuera de `tokens.css` vacío
