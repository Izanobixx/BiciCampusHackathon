# Dirección visual de BiciCampus


## Tema, público y trabajo principal
- **Tema**: préstamo de bicis y patinetes en el campus de la UPV.
- **Público**: estudiantes y personal, con el móvil en la mano, entre una clase y otra. Operarios y gestores para
  incidencias y el panel.
- **Trabajo principal**: encontrar ya una estación con un vehículo que pueda coger, y reservarlo.

## Idea: la señalética del campus, no una app de startup
El mundo de BiciCampus es la **calle**: docks de metal, señales de carril bici, hormigón, luz mediterránea. La web debe
parecer **señalética de movilidad**, clara a un metro de distancia, y no un panel SaaS.

**Elemento firma (el único sitio donde nos arriesgamos): la fila de docks.** Cada estación se dibuja como su fila real de
docks: un hueco por dock con una bici, un patinete con su batería como relleno, un hueco libre o un dock averiado tachado.
Se lee de un vistazo si está vacía, llena o a medias; el semáforo de E1 sale del dibujo y no de una pastilla de color.
Todo lo demás es tranquilo y disciplinado.

## Volumen: la fila de docks en isométrico (CSS 3D, sin WebGL)
- Cada dock es una pieza en perspectiva isométrica hecha con CSS (`transform` y `preserve-3d`), no con THREE.js ni canvas:
  son elementos HTML normales, testeables y accesibles, fluidos en cualquier móvil y sin dependencias nuevas.
- Bici: bloque asfalto que sobresale del dock. Patinete: la batería sube por dentro como un nivel de líquido (ámbar por
  debajo del 20 %). Libre: hueco hundido. Averiado: franja roja inclinada.
- El mapa queda fuera: E0 lo declara fuera de alcance. El volumen solo dibuja la lista que sí pide la épica.

## Color (7 tonos con nombre)
| Nombre | Hex | Uso |
|---|---|---|
| Hormigón | `#E9ECEA` | fondo de página (gris frío, no crema) |
| Papel | `#F8F9F8` | superficies elevadas (ficha, hoja inferior) |
| Asfalto | `#1F2427` | texto principal, docks ocupados por bici |
| Azul señal | `#1C4E8F` | marca y acción principal (el azul de las señales de carril bici) |
| Verde dock | `#2E7D4F` | libre, disponible, reservable |
| Ámbar batería | `#C98A00` | batería baja, semáforo medio |
| Rojo avería | `#B8362B` | averiado, errores |

Los tres últimos son funcionales: solo aparecen cuando significan algo.

## Tipografía
- **Barlow Semi Condensed** (500/600): nombres de estación, cifras grandes, títulos. Nace de las señales de carretera.
- **Atkinson Hyperlegible** (400/700): todo lo demás. Diseñada para leerse en cualquier condición.
- Cifras tabulares (`tabular-nums`) en contadores, ids y batería. Nada de monoespaciada.
- Escala: 14, 16, 20, 28, 40 px. Líneas de menos de 70 caracteres.

## Composición (móvil primero)
```
┌──────────────────────────────┐
│ BiciCampus        09:10      │  ← hora del reloj de la app (X-Reloj en la demo)
│ [Bici] [Patinete] [>=20 %]    │  ← filtros fijos arriba
├──────────────────────────────┤
│ Acceso Camino de Vera        │  ← Barlow 28, alineado a la izquierda
│ ▮▮▮▮◧◧▯▯▯▯▯▯   4 libres     │  ← fila de docks + una sola cifra
│                              │
│ Ágora                        │
│ ▮▮▮▮▮▮▮▮▮▮▮▮   llena         │
└──────────────────────────────┘
Ficha: la fila de docks a lo ancho; tocar un hueco abre la hoja del vehículo con «Reservar P-017».
```
- Estaciones como **filas separadas por aire**, no tarjetas con sombra.
- Alineación a la izquierda en todo; una sola columna en móvil, lista y ficha lado a lado en escritorio.
- Radios por jerarquía: docks 3 px, botones 8 px, hoja inferior 16 px arriba.

## Movimiento
Dos momentos, nada más:
1. Al abrir, los docks de cada estación se rellenan de izquierda a derecha (300 ms, una vez).
2. Al reservar, el vehículo se eleva del dock unos píxeles, gira ligeramente y queda marcado como reservado (400 ms). Es
   la respuesta a la acción del usuario: enseña qué ha cambiado.
Con `prefers-reduced-motion` no hay movimiento: el hueco cambia de estado directamente.

## Textos
Español llano y en frase normal. Botones con verbo: «Reservar P-017», «Ver estación». Errores que dicen qué pasó y qué
hacer: «P-018 tiene 19 % de batería. Elige otro patinete o espera a que cargue.» Estados vacíos que invitan: «No hay
patinetes con 20 % o más aquí. Prueba en Ágora, a 3 minutos.»

## Lo que NO haremos (delata IA)
Degradados, sombras iguales en todo, tarjetas redondeadas idénticas, emojis, etiquetas en MAYÚSCULAS, «A, B»,
flechas -> en botones, fondo crema con terracota, negro con verde ácido, Inter, iconos decorativos, animación en cada bloque.
