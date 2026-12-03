# Diseño del change e1-web

## Pantallas
- Rutas sin librería: `App` lee `location.pathname` y escucha `popstate`; navegar = `history.pushState`. `/` y `/estaciones` listado, `/estaciones/:id` detalle, `/vehiculos` búsqueda, `/estilo` (existe). Barra superior §7.1 de docs/diseno.md con pestañas Estaciones y Vehículos (`aria-current="page"`).
- Cliente `src/api.ts`: `fetch("/api/...")` con `X-Usuario: u1` fijo. Un error devuelve el `code` del cuerpo; un fallo de red es `ERROR_INTERNO`. Sin AbortController (jsdom y fetch de Node no lo combinan): un contador de petición descarta las respuestas viejas.
- ListadoEstaciones consume GET /api/estaciones (`{ total, estaciones }`, D-035): lista con nombre accesible "Estaciones" (`ul` con `aria-label`); cada `li` con `aria-labelledby` al h2 del nombre, en el orden de la API. Por fila: `aria-label` "N bicis" y "N patinetes", texto `Docks libres N`, píldora con texto Vacía, Normal o Llena y botón `Ver <nombre>`.
- DetalleEstacion consume GET /api/estaciones/:id: h1, el mismo resumen que la fila, `FilaDocks` (andén §7.3) y lista "Vehículos aquí" de `TarjetaVehiculo`.
- BuscadorVehiculos consume GET /api/estaciones (opciones, `value`=id) y GET /api/vehiculos (`{ total, vehiculos }`): controles con etiqueta Tipo (select: vacío, Bici, Patinete), Estación (select), "Batería ≥" (input de texto) y "Solo disponibles" (checkbox). Consulta al cambiar un control; vacío no se envía (D-031); sin validación en cliente. Resultado: texto "N vehículos" y lista "Resultados".
- TarjetaVehiculo (`li` con `aria-labelledby` al id): id, icono §8, estado en palabra (Libre, Reservado, Averiado), batería "N %" solo en patinetes, estación en la búsqueda; la API no da el dock, no se pinta. Con `bateriaBaja` el texto "Batería baja"; con `reservable` falso el texto "No reservable".
- Estados: carga con `aria-busy="true"` y "Cargando estaciones" o "Cargando vehículos"; vacío (listado: "No hay estaciones abiertas ahora mismo."; búsqueda: "Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima."); error `role="status"`. NO_ENCONTRADO: "Esa estación no existe o está cerrada. Elige otra del listado." y enlace "Ver estaciones"; PARAMETRO_INVALIDO: "Algún filtro no es válido. La batería va de 0 a 100."; otro: "No hemos podido cargar los datos. Inténtalo de nuevo."
- Estilo (docs/diseno.md §11): color solo con tokens de `tokens.css`, paneles `.vidrio`, textos §10, foco §9, `prefers-reduced-motion`. `FilaDocks` pasa a andén isométrico: props `nombre`, `capacidad`, `vehiculos`; `role="group"` con el aria-label de §9; sin `onSeleccionar` los docks no son botones ni `li` (la ficha y Reservar son de E2-web).

## Orden de validación
- La web no valida ni reordena: pinta el `code` de la API. Si fallan varios, manda la API: 422 antes que 404 (D-013). En el detalle, 404 muestra el aviso y oculta la lista.

## Parámetros
- Ninguno de `negocio.ts`: el umbral de batería lo calcula la API (`bateriaBaja`, `reservable`).

## Decisiones
- D-001, D-003, D-009, D-010, D-011, D-012, D-013, D-015, D-030, D-031, D-033, D-035.

## Arnés de test
- Tests en `apps/web/test/aceptacion/e1-web.test.tsx` (Vitest, jsdom, Testing Library). No usan la API real: cada test hace `vi.stubGlobal("fetch", ...)` con una función que responde según la URL y el método, con los datos de ejemplo de las historias.
- Formas: `{ total, estaciones }` (D-035) con `nombre`, `bicisDisponibles`, `patinetesDisponibles`, `docksLibres`, `semaforo`; detalle con lo mismo más `vehiculos`; `{ total, vehiculos }` con `reservable` y `bateriaBaja` booleanos (D-010, D-013); errores `{ code, message }` con 404 y 422.
- Cada test: stub, `history.pushState({}, "", ruta)`, `render(<App />)` y esperas con `findBy*`. Se buscan elementos como una persona: `getByRole` (lista por nombre, `listitem` por nombre, `status`, `link`, `button`), `getByLabelText` (controles y `aria-label` "N bicis") y `getByText`, con `within` para acotar a una fila. Sin selectores CSS ni atributos `data-*`. Los escenarios con filtros comprueban la URL pedida al stub. Sin `X-Reloj`.

## Fuera de alcance
- Ficha del vehículo, Reservar y cuenta atrás (E2-web), bono y usuario de la barra (E3), hora de la cabecera, selector de usuario, filtros dentro del detalle, la pantalla de zonas (D-063) y cambios de CR1. Requiere e1-contrato (422, orden) y e1-derivados (`reservable`, `bateriaBaja`) ya construidos.
