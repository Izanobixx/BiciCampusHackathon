---
name: lo-justo
description: Criterio de alcance del programador (principio YAGNI) con lo que ya existe en BiciCampus. Úsalo antes de escribir cualquier fichero, función, componente o dependencia nueva.
user-invocable: false
---

# Lo justo

Escribe la menor cantidad de código que cumple la spec y pone en verde los tests del change. Menos código es menos que revisar, menos que romper en un CR y menos tokens.

## La escalera (en este orden, antes de escribir algo nuevo)
1. ¿Lo pide una task de tasks.md o un escenario de la spec? Si no, no lo escribas.
2. ¿Ya existe en el repo? Búscalo con Grep antes de crearlo:
   - reglas y cálculos: apps/api/src/domain/
   - valores de negocio: apps/api/src/domain/negocio.ts
   - errores: el catálogo { code, message } del núcleo
   - reloj y usuario: el tratamiento de X-Reloj y X-Usuario del núcleo
   - web: apps/web/src/api.ts, los componentes de apps/web/src/estilo/ (FilaDocks) y tokens.css
3. ¿Lo resuelve la plataforma? Date e Intl para fechas, horas y euros; zod para validar; SQL directo con better-sqlite3; estado de React en la web.
4. ¿Lo resuelve una dependencia ya instalada? Usa la que hay; no añadas otra que haga lo mismo.
5. Solo entonces escribe lo mínimo, en el sitio que indica design.md.

## No añadas
- Opciones, parámetros o configurabilidad que ninguna task pida.
- Capas o patrones de más: repositorios genéricos, fábricas, inyección de dependencias, clases donde basta una función.
- Librerías nuevas para fechas, estado, formularios, estilos o componentes.
- Código "por si acaso": ramas para casos que ningún escenario contempla, y endpoints o campos que nadie consume.

## Nunca recortes
- La validación con zod de cada entrada.
- Los errores del contrato, con su status y su code literal.
- La comprobación de titular y de rol.
- La accesibilidad: etiquetas, foco visible y contraste.
- Lo que pida docs/diseno.md, aunque exista una opción más simple.

## Cómo lo comprueba el sistema
El revisor marca como hallazgo BAJA el código que ninguna task pide (sobreconstrucción).

Fuentes: principio YAGNI; idea inspirada en ponytail (MIT), reescrita para BiciCampus. No usamos su plugin.
