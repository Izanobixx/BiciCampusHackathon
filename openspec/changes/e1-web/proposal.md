# Propuesta: e1-web

## Por qué
E1 ya tiene API de estaciones y búsqueda, pero el usuario no ve nada. Por D-015, cada épica con wireframe cierra con su change `-web` en la última ola: aquí se construyen las pantallas de E1 sobre la API (e1-estaciones, e1-busqueda, e1-contrato y e1-derivados) y se aplica la dirección visual "Andén de cristal" (docs/diseno.md), que sustituye al estilo anterior.

## Qué cambia
- Capacidad nueva `web` con tres pantallas: listado de estaciones (`/estaciones`), detalle de estación (`/estaciones/:id`) y búsqueda de vehículos (`/vehiculos`).
- Cliente de la API con `X-Usuario: u1`, rutas por `history` sin librería nueva y barra superior con dos pestañas.
- Se reescriben `tokens.css`, `FilaDocks` (pasa a andén isométrico) y `/estilo` según docs/diseno.md §11.
- Los tests de aceptación web renderizan la app y simulan `fetch` con los datos de ejemplo (formas de D-035, `reservable` y `bateriaBaja` de D-010 y D-013); no se añade arnés nuevo.

## Historias y reglas
- US-13 (listado: E1-R1, E1-R2, E1-R4, E1-R7), US-14 (detalle: E1-R1, E1-R2, E1-R3, E1-R6, E1-R7) y US-15 (búsqueda: E1-R5, E1-R6): 22 escenarios en 9 requisitos.
- Decisiones: D-001, D-003, D-009 a D-013, D-015, D-030, D-031, D-033, D-035.

## Impacto
- API: ninguno. La web depende de que e1-contrato (422 y orden estable) y e1-derivados (`reservable`, `bateriaBaja` en `/api/vehiculos` y en el detalle) estén construidos.
- `FilaDocks` cambia de props y de aria-label: su test unitario se actualiza. Futuros changes `-web` (E2 a E4) reutilizan el andén, los tokens y la barra.
- Fuera de alcance: ficha, Reservar y cuenta atrás (E2-web), bono y usuario (E3), hora de la cabecera, selector de usuario y zonas (D-063).
