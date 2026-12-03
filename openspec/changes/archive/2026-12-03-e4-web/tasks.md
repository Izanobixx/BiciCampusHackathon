## 1. Cliente y formato
- [x] 1.1 `src/api.ts`: tipos `Panel` e `Incidencia` (`id`, `vehiculoId`, `usuarioId`, `tipo`, `gravedad`, `descripcion`, `estado`, `creadaEn`) y funciones `pedirPanel`, `pedirIncidencias` (sin `estado`) y `tomarIncidencia(id)` (PATCH con `{ estado: "EN_REPARACION" }`)
- [x] 1.2 `src/formato.ts`: `porcentaje1(n)` ("100,0 %", "98,7 %"), `euros(cent)` ("0,00 €") y `diaMes(ms)` en Europe/Madrid, con su test unitario en `apps/web/test/unit/formato.test.ts`

## 2. Pantalla
- [x] 2.1 Ruta `/panel` y pestaña "Panel" en `App.tsx` (aria-current en ella; Estaciones deja de ser la actual)
- [x] 2.2 `paginas/PaginaPanel.tsx`: las dos cargas en paralelo, `aria-busy` con "Cargando el panel de flota", 409 `ROL_NO_AUTORIZADO` por sección y aviso único si son los dos, error genérico por sección
- [x] 2.3 `PanelFlota`: h2, "hoy dd/mm", indicadores como `role="group"` con etiqueta y valor, y Top salidas con su texto vacío
- [x] 2.4 `ColaOperario`: filas no RESUELTA en el orden de la API, gravedad, id de vehículo, tipo en palabra, descripción, estado y botón "Tomar" solo en ABIERTA; estado vacío
- [x] 2.5 Acción Tomar: PATCH, reconsulta de la cola con 200 y aviso "<message> (<code>)" con reconsulta con error
- [x] 2.6 Estilo con tokens: panel y filas con `.vidrio`, píldoras de gravedad, aviso §7.8, foco §9 y `prefers-reduced-motion`; `grep` de colores sueltos fuera de `tokens.css` vacío

## 3. Revisión visual
- [ ] 3.1 `node scripts/capturas.mjs e4-web /panel` (con u5 y con u4) y comparar con la maqueta (docs/diseno.md §12)
