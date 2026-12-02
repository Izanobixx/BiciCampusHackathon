---
name: diseno-bicicampus
description: Sistema de diseño de la web de BiciCampus (tokens, elemento firma, lista negra, calidad mínima y revisión visual). Úsalo en cualquier change -web y al revisar pantallas.
user-invocable: false
paths: apps/web/**
---

# Diseño de BiciCampus

## Fuente única
- Dirección visual: docs/diseno.md. La decide el equipo y manda sobre esta skill.
- Estilo: apps/web/src/estilo/tokens.css (colores con nombre, tipografía, espaciado en múltiplos de 4 px, radios por jerarquía) y los componentes base de apps/web/src/estilo/. Ningún color hex, tamaño de fuente ni sombra fuera de tokens.css.
- Tipografía: Barlow Semi Condensed para nombres de estación y cifras grandes; Atkinson Hyperlegible para todo lo demás. Cifras con tabular-nums.

## Elemento firma: el dock
Cada estación se dibuja como su fila real de docks (FilaDocks): bici, patinete con su batería como relleno, libre y averiado. La ocupación y el semáforo (VACIA, NORMAL, LLENA) se leen en esa fila, no en una etiqueta de color suelta.
- La fila se dibuja en vista isométrica con CSS 3D (transform y transform-style: preserve-3d). Sin THREE.js ni canvas.
- Accesible: role="img" y un aria-label como "8 de 12 docks ocupados: 5 bicis, 2 patinetes, 1 averiado".

## Movimiento
Aparte de la carga inicial, la única animación es el vehículo que sale de su dock al reservarlo (se eleva fuera del dock). Nada más se mueve. Respeta prefers-reduced-motion: con esa preferencia, el vehículo cambia de estado sin animación.

## Lista negra (delata un diseño genérico de IA)
Degradados. La misma sombra gris en todas las tarjetas. Todo en tarjetas redondeadas idénticas. Emojis. Etiquetas en MAYÚSCULAS espaciadas. Separadores de punto medio en la interfaz. Flechas en los botones. Fondo crema con acento terracota. Fondo negro con acento verde ácido. La fuente Inter. Iconos decorativos sin función. Animaciones de entrada en cada bloque.

## Calidad mínima
- Móvil primero (360 px) y también escritorio. Foco visible con teclado. Contraste AA.
- Etiqueta en cada campo. El estado nunca se comunica solo con color.

## Textos
- Castellano llano, en frase normal (no Title Case). Botones con el verbo primero: "Reservar P-017".
- Errores que dicen qué pasó y qué hacer, a partir del code: "Este patinete no tiene batería suficiente. Elige otro con más carga."
- Estados vacíos que invitan a actuar. Importes como 1,50 €.

## Revisión visual
- El programador genera las capturas antes de terminar: node scripts/capturas.mjs <change> <ruta> [<ruta>...]
  El script arranca la API y la web, hace capturas a 390x844 y 1280x800 en docs/trabajo/capturas/<change>/ y las apaga.
- Mira cada PNG con Read y compáralo con docs/diseno.md y con esta lista. Como máximo, dos pasadas de corrección.
- El revisor lee esas capturas. Si faltan, es un hallazgo MEDIA. Un incumplimiento de la lista negra también es MEDIA.
