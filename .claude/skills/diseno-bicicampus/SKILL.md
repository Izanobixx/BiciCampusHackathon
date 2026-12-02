---
name: diseno-bicicampus
description: Sistema de diseño de la web de BiciCampus, Andén de cristal (fuente única, tokens, andén isométrico, vidrio, movimiento, lista negra, accesibilidad, textos y revisión visual). Úsalo en cualquier change -web y al revisar pantallas.
user-invocable: false
paths: apps/web/**
---

# Diseño de BiciCampus: Andén de cristal

## Fuente única
- Las reglas están en docs/diseno.md y mandan sobre esta skill. Si algo de aquí no cuadra con ese documento, gana el documento.
- El objetivo visual es docs/diseno/maqueta.html con sus capturas maqueta-escritorio.png y maqueta-movil.png. El programador puede portar su CSS y su comportamiento a componentes React con tokens.css, cambiando cada color suelto por su token. Sus datos y textos son de relleno y no se copian.
- Tokens: todo color, sombra y rgba vive en apps/web/src/estilo/tokens.css. Fuera de ese fichero no hay hex, rgb(), rgba() ni white o black (grep de la sección 11).
- Tipografía: Barlow Semi Condensed para titulares, cifras y botones; Atkinson Hyperlegible para leer. Con @fontsource y cifras que cambian con tabular-nums.

## Elemento firma: el andén isométrico
- Andén en CSS 3D (perspective y transform-style: preserve-3d) donde cada dock y cada vehículo es una caja 3D con tapa, frente y lado (sección 7.3). Sin THREE.js, WebGL ni canvas.
- El estado gana al tipo en el color del vehículo. En móvil el andén entero cabe en su panel.

## Material
- Paneles con la clase base .vidrio de la sección 4: fondo --vidrio, backdrop-filter blur(22px) saturate(1.7), radio 28px, --sombra-vidrio y brillo radial que sigue al puntero con --mx y --my. Jerarquía por radio y opacidad, no por la misma sombra repetida.

## Movimiento
- Curva --muelle para toques, píldoras deslizantes, batería y reserva, con las duraciones de la sección 5.
- Todo lo pulsable se encoge a scale(.96) en :active y vuelve con el muelle.
- Un único momento orquestado por pantalla: la reserva (el vehículo sube, deja su sombra y sale la onda ámbar). Sin animaciones de entrada al hacer scroll.
- prefers-reduced-motion: reduce desactiva todas las animaciones y transiciones, sin excepción.

## Lista negra (sección 1 de docs/diseno.md)
Fondo crema con serif de titular y acento terracota. Fondo casi negro con un solo acento verde ácido. Tarjetas idénticas con la misma sombra gris y el mismo radio. Etiquetas en mayúsculas espaciadas encima de cada título. Separadores con puntos medios o rayas. Flechas en el texto de los botones. Fuentes monoespaciadas para datos. Animaciones de entrada al hacer scroll. Degradados morados o azul eléctrico de startup de IA. Modo oscuro por defecto. Un mapa.
- Degradados y blur sí, pero solo los que define docs/diseno.md (fondo, vidrio, andén, botón principal, batería, avatar y reserva).

## Accesibilidad (sección 9)
- Foco visible: outline 2.5px solid var(--azul-2) con offset 3px. Contraste AA, texto de estado con los tokens -texto y texto mínimo de 13px.
- Andén con role="group" y aria-label resumen. Cada dock con vehículo es un button con aria-label "P-001, dock 3, libre"; los docks vacíos quedan fuera del tabulador.
- aria-pressed en filtros y estaciones, aria-current="page" en pestañas, role="status" en avisos y errores, aria-hidden en fondo, grano y manchas.
- El color nunca es la única señal y todo lo del andén se puede hacer desde la lista con teclado.

## Textos (sección 10)
- Tuteo, frases cortas, sin tecnicismos, exclamaciones ni emojis. En pantalla: Libre, Reservado, Averiado, Bici mecánica, Patinete eléctrico, Bono básico, Bono plus.
- Botones con verbo y objeto: "Reservar P-001". Errores a partir del code que dicen qué pasó y qué hacer. Estados vacíos que invitan a actuar.

## Revisión visual
- El programador captura antes de terminar: node scripts/capturas.mjs <change> <ruta> [más rutas], a 390x844 y 1280x800 en docs/trabajo/capturas/<change>/.
- Mira cada PNG con Read y compáralo con docs/diseno/maqueta-escritorio.png, maqueta-movil.png y la sección 12. Como máximo, dos pasadas de corrección.
- El revisor lee esas capturas. Si faltan, es MEDIA. Una diferencia con la maqueta en disposición, material o andén es MEDIA. Un elemento de la lista negra o un color fuera de tokens.css también es MEDIA.
