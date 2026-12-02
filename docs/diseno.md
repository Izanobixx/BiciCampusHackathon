# Dirección visual de BiciCampus: Andén de cristal

## Resumen para el programador (léelo primero)
1. La web tiene que parecerse a la maqueta `docs/diseno/maqueta.html` (capturas en `docs/diseno/maqueta-escritorio.png` y `docs/diseno/maqueta-movil.png`).
2. Fondo claro y vivo, paneles de vidrio esmerilado y un andén de docks en 3D isométrico hecho con CSS como protagonista.
3. Todo color vive en `apps/web/src/estilo/tokens.css` como variable CSS. Fuera de ese fichero no hay ni un hex ni un rgba.
4. Todo lo que se toca responde con un muelle (`--muelle`). Un solo momento orquestado: la reserva, que eleva el vehículo.
5. Los datos y textos de la maqueta son de relleno. Los reales salen de la API y de las épicas; la hora es la del reloj de la app.

## 0. Referencia, alcance y relevo

### La maqueta es el objetivo
- `docs/diseno/maqueta.html` es la referencia visual. La web final tiene que verse como ella.
- El programador puede portar su CSS y su comportamiento a componentes React. Al portarlo, cambia cada color suelto por su token de la sección 2.
- Sus datos y textos son de relleno: estaciones de 8 docks, "Bono mensual", reserva de 15 minutos, hora del dispositivo. Nada de eso se copia. Los datos reales salen de la API y los textos de las épicas y de este documento.
- Si la maqueta y este documento difieren, manda este documento.

### Qué sustituye
- Esta dirección sustituye a la anterior ("señalética del campus", fila de docks plana, paleta hormigón y asfalto).
- En el siguiente change `-web` hay que reescribir para que sigan este documento:
  - `apps/web/src/estilo/tokens.css` (tokens nuevos de la sección 2).
  - `apps/web/src/estilo/FilaDocks.tsx` y `FilaDocks.css` (pasa a ser el andén isométrico de la sección 7.3).
  - La página `/estilo` (`PaginaEstilo.tsx` y `PaginaEstilo.css`) del PR 16, que debe enseñar los componentes de la sección 7.

### Datos coherentes con el negocio
- Una reserva dura 10 minutos (E2-R6). El texto es "Se guarda para ti 10 minutos." La duración que se pinta sale de la API.
- Los bonos se muestran como "Bono básico" y "Bono plus". Sin bono: "Sin bono".
- La hora que se muestra es la del reloj de la app que da la API (`X-Reloj` en la demo). Nunca la del dispositivo. La cuenta atrás también se calcula con ese reloj.
- Las estaciones y vehículos de ejemplo son los de la semilla de E0 y E1: `ST-01` Ágora, `ST-02` Biblioteca General, `ST-09` Cubos (en obras), `B-001`, `P-001`, `P-018` con 19 % de batería, `B-060` averiada.

## 1. Idea general
La dirección se llama "Andén de cristal". Es una app de movilidad de campus actual, luminosa y táctil, como una app nativa reciente. No es un panel académico.

Tres ideas mandan:
- **Luz de día.** Fondo claro y vivo, con manchas de color difuminadas que se mueven muy despacio. Nada de modo oscuro por defecto.
- **Vidrio líquido.** Los paneles son cristal esmerilado que deja ver el fondo. Tienen un filo de luz arriba y un brillo que sigue al puntero.
- **Objetos con peso.** Los docks y los vehículos son volúmenes en 3D isométrico hechos con CSS (`transform` y `preserve-3d`, sin WebGL ni canvas). Todo lo que se toca responde con un muelle, no con un fundido plano.

El protagonista es el andén en 3D. Lo demás es tranquilo y legible para no competir con él.

### Lo que NO queremos (si aparece, es un error)
- Fondos crema con serif de titular y acento terracota.
- Fondo casi negro con un solo acento verde ácido.
- Tarjetas idénticas con la misma sombra gris y el mismo radio en todo.
- Etiquetas en mayúsculas con mucho espaciado encima de cada título.
- Separadores con puntos medios o rayas. Flechas añadidas al texto de los botones.
- Fuentes monoespaciadas para datos pequeños.
- Animaciones de entrada en cada sección al hacer scroll.
- Degradados morados o azul eléctrico de "startup de IA".
- Modo oscuro por defecto.
- Un mapa: E0 lo deja fuera de alcance.

## 2. Tokens de color
Todos los colores, sin excepción, son variables de `:root` en `apps/web/src/estilo/tokens.css`. Eso incluye las manchas del fondo, las caras de docks y vehículos, los rgba del vidrio y las sombras.

Reglas:
- Fuera de `tokens.css` no hay hex, ni `rgb()`, ni `rgba()`, ni nombres de color como `white` o `black`. El revisor lo comprueba con `grep`.
- En componentes se usa siempre el nombre: `var(--azul)`. En SVG, `fill="var(--azul)"` o `currentColor`.
- Si hace falta un tono nuevo, se añade a `tokens.css` con nombre y se documenta aquí.

### Lista completa de `tokens.css`
```css
:root {
  /* Marca y estado */
  --azul: #1C4E8F;        /* marca, botón principal, selección */
  --azul-2: #3D7BD6;      /* degradado del botón, foco, brillo de selección */
  --verde: #2E7D4F;       /* "Libre", barras de batería, anillo */
  --verde-2: #43C27A;     /* luz de dock libre, interruptor activo */
  --ambar: #E0A21A;       /* reservado, cuenta atrás, aviso de reserva */
  --rojo: #D2483B;        /* averiado, batería baja, errores */
  --rojo-2: #B53A2F;      /* inicio del degradado de batería baja */

  /* Texto */
  --tinta: #16202A;       /* texto principal y titulares */
  --tinta-2: #4C5A66;     /* texto secundario, etiquetas */
  --blanco: #FFFFFF;
  --negro: #000000;       /* solo dentro de color-mix */

  /* Texto de estado (contraste AA comprobado, ver más abajo) */
  --verde-texto: color-mix(in srgb, var(--verde) 80%, var(--negro));
  --ambar-texto: color-mix(in srgb, var(--ambar) 60%, var(--negro));
  --rojo-texto: color-mix(in srgb, var(--rojo) 80%, var(--negro));

  /* Fondo */
  --fondo: #DDE6EE;
  --mancha-cielo: #9CC3F0;
  --mancha-menta: #A9E3C1;
  --mancha-ambar: #F6D98E;
  --mancha-lavanda: #C9D6FF;

  /* Vidrio y blancos translúcidos */
  --vidrio: rgba(255, 255, 255, .52);
  --vidrio-borde: rgba(255, 255, 255, .75);
  --blanco-35: rgba(255, 255, 255, .35);
  --blanco-40: rgba(255, 255, 255, .40);
  --blanco-45: rgba(255, 255, 255, .45);
  --blanco-50: rgba(255, 255, 255, .50);
  --blanco-55: rgba(255, 255, 255, .55);
  --blanco-60: rgba(255, 255, 255, .60);
  --blanco-80: rgba(255, 255, 255, .80);
  --blanco-85: rgba(255, 255, 255, .85);
  --blanco-90: rgba(255, 255, 255, .90);

  /* Tinta translúcida (sombras, pistas, bordes) */
  --tinta-05: rgba(22, 32, 42, .05);
  --tinta-08: rgba(22, 32, 42, .08);
  --tinta-10: rgba(22, 32, 42, .10);
  --tinta-12: rgba(22, 32, 42, .12);
  --tinta-15: rgba(22, 32, 42, .15);
  --tinta-18: rgba(22, 32, 42, .18);
  --tinta-25: rgba(22, 32, 42, .25);
  --tinta-28: rgba(22, 32, 42, .28);
  --tinta-35: rgba(22, 32, 42, .35);
  --tinta-50: rgba(22, 32, 42, .50);

  /* Azul y ámbar translúcidos */
  --azul-40: rgba(28, 78, 143, .40);
  --azul-70: rgba(28, 78, 143, .70);
  --azul-80: rgba(28, 78, 143, .80);
  --azul-2-50: rgba(61, 123, 214, .50);
  --ambar-40: rgba(224, 162, 26, .40);
  --reserva-fondo: rgba(255, 235, 190, .80);

  /* Docks en 3D */
  --dock-tapa-1: #F7F9FB;
  --dock-tapa-2: #DCE3EA;
  --dock-frente: #BFCAD4;
  --dock-lado: #A8B5C1;
  --dock-luz-apagada: #C5CED6;
  --dock-sel-1: #E4EEFB;
  --dock-sel-2: #BCD2EE;

  /* Vehículos en 3D (caras laterales) */
  --veh-tapa-2: #E8EEF3;
  --bici-frente: #2A5FA8;
  --bici-lado: #1C4E8F;
  --patinete-frente: #2E8F5B;
  --patinete-lado: #22704A;
  --reservado-frente: #D69A1C;
  --reservado-lado: #B37F12;
  --averiado-frente: #C4544A;
  --averiado-lado: #A23E35;

  /* Cuadrados de icono en la lista */
  --ico-bici: #DCE8F8;
  --ico-patinete: #DDF3E6;
}
```

### Sombras con nombre (también en `tokens.css`)
```css
:root {
  --sombra-vidrio:
    inset 0 1px 0 var(--vidrio-borde),
    inset 0 0 0 1px var(--blanco-45),
    0 18px 50px -18px var(--tinta-28),
    0 2px 6px var(--tinta-05);
  --sombra-pildora: 0 4px 14px -4px var(--tinta-25);
  --sombra-tarjeta-hover: 0 12px 24px -12px var(--tinta-28);
  --sombra-boton: inset 0 1px 0 var(--blanco-40), 0 14px 30px -10px var(--azul-70);
  --sombra-boton-hover: inset 0 1px 0 var(--blanco-40), 0 20px 40px -12px var(--azul-80);
  --sombra-anden: 0 40px 60px -20px var(--tinta-35), inset 0 0 0 1px var(--blanco-90);
}
```

### Fondo vivo
- Fondo base de la página: `var(--fondo)`.
- Cuatro manchas circulares en `position: fixed`, detrás de todo, dentro de un contenedor con `filter: blur(70px) saturate(1.2)` y opacidad .85.

| Mancha | Token | Tamaño | Posición | Opacidad | Duración |
|---|---|---|---|---|---|
| Azul cielo | `--mancha-cielo` | 55vw | arriba a la izquierda | .85 | 26 s |
| Verde menta | `--mancha-menta` | 45vw | arriba a la derecha | .85 | 20 s |
| Ámbar suave | `--mancha-ambar` | 40vw | abajo al centro | .55 | 30 s |
| Lavanda | `--mancha-lavanda` | 30vw | abajo a la izquierda | .85 | 24 s |

```css
@keyframes flota { to { transform: translate(6vw, 4vh) scale(1.12); } }
/* cada mancha: animation: flota <duración> ease-in-out infinite alternate */
```
- Encima va una capa de grano: ruido SVG con `feTurbulence` (`baseFrequency .9`, `numOctaves 2`), opacidad .25 y `mix-blend-mode: overlay`. Así el fondo no parece plástico.

### Colores de los vehículos en 3D
| Caso | Frente | Lado |
|---|---|---|
| Bici | `--bici-frente` | `--bici-lado` |
| Patinete | `--patinete-frente` | `--patinete-lado` |
| Reservado (cualquier tipo) | `--reservado-frente` | `--reservado-lado` |
| Averiado (cualquier tipo) | `--averiado-frente` | `--averiado-lado` |

El estado gana al tipo: un patinete reservado se pinta ámbar.

### Contraste
- Todo texto sobre vidrio usa `--tinta` o `--tinta-2`.
- Texto normal: AA, 4.5:1 como mínimo. Texto grande (18.66px en negrita o 24px): 3:1.
- El ámbar puro nunca es color de texto. Tampoco el verde ni el rojo puros en texto pequeño.
- Para texto de estado se usan los tokens `-texto`. Cifras medidas sobre blanco y sobre la píldora de estado (16 % del color con blanco):

| Token | Sobre blanco | Sobre su píldora |
|---|---|---|
| `--verde-texto` | 7.06 | 5.72 |
| `--ambar-texto` | 5.61 | 4.96 |
| `--rojo-texto` | 6.36 | 5.12 |

Nota: el ámbar mezclado solo al 20 % con negro da 3.04 sobre su píldora y no llega a AA. Por eso `--ambar-texto` lleva un 40 % de negro.

## 3. Tipografía
- Titulares, números, botones y etiquetas cortas: **Barlow Semi Condensed** (500, 600 y 700).
- Texto de lectura: **Atkinson Hyperlegible** (400 y 700).
- Se cargan con `@fontsource` (paquetes npm), importados en `tokens.css`. Nunca desde Google Fonts ni desde un CDN.

```css
:root {
  --display: "Barlow Semi Condensed", system-ui, sans-serif;
  --texto: "Atkinson Hyperlegible", system-ui, sans-serif;
}
```

| Uso | Familia | Peso | Tamaño | Interlineado | Espaciado |
|---|---|---|---|---|---|
| Nombre de estación (h1) | display | 700 | `clamp(34px, 4.4vw, 56px)` | .95 | -0.02em |
| Identificador en la ficha | display | 700 | 72px | .9 | -0.03em |
| Títulos de panel (h2) | display | 700 | 24px | normal | 0 |
| Hora | display | 700 | 30px | normal | 0 |
| Botón principal | display | 700 | 21px | normal | 0 |
| Pestañas y filtros | display | 600 | 15 a 16px | normal | 0 |
| Texto base | texto | 400 | 15px | 1.5 | 0 |
| Texto secundario | texto | 400 | 13 a 14px | 1.5 | 0 |

- Números que cambian (hora, cuenta atrás, batería, libres): `font-variant-numeric: tabular-nums`.
- Todo en minúscula normal (sentence case). Nada de mayúsculas sostenidas ni `text-transform: uppercase`.
- Nada de fuentes monoespaciadas.

## 4. Material de vidrio (clase base `.vidrio`)
```css
.vidrio {
  position: relative;
  isolation: isolate;
  background: var(--vidrio);
  backdrop-filter: blur(22px) saturate(1.7);
  -webkit-backdrop-filter: blur(22px) saturate(1.7);
  border-radius: 28px;
  box-shadow: var(--sombra-vidrio);
}
.vidrio::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(420px circle at var(--mx, 50%) var(--my, -20%), var(--blanco-55), transparent 45%);
}
```

Radios:

| Elemento | Radio |
|---|---|
| Paneles grandes | 28px |
| Tarjetas | 22px |
| Datos y filas internas | 18 a 20px |
| Píldoras | 999px |

Brillo que sigue al puntero:
- Un `pointermove` en el panel pone `--mx` y `--my` con la posición del ratón relativa al panel, en px.
- Sin ratón (táctil), el brillo se queda arriba en el centro (los valores por defecto).

Jerarquía por radio y opacidad, no por sombra repetida:

| Nivel | Fondo | Sombra |
|---|---|---|
| Panel contenedor | `--vidrio` (52 %) | `--sombra-vidrio` |
| Contenido (datos, filas) | `--blanco-50` o `--blanco-55` | ninguna |
| Seleccionado | `--blanco-85` a `--blanco` | la del componente |

## 5. Movimiento
Curva principal, el muelle (rebote suave, como iOS):
```css
:root {
  --muelle: linear(0, .009, .035 2.1%, .141 4.4%, .723 12.9%, .938 16.7%, 1.017 19.4%, 1.067, 1.099 24.3%, 1.108 26%, 1.100, 1.078 30.1%, 1.049 32.4%, .989 37.5%, .973 40.6%, .968 43.3%, .975 48.5%, .997 57.7%, 1.003 63.6%, 1);
}
```

| Movimiento | Duración | Curva |
|---|---|---|
| Respuesta a un toque (escala, hover) | 0.4 a 0.45 s | `--muelle` |
| Píldoras que se deslizan (`left`, `width`) | 0.5 s | `--muelle` |
| Elevar un vehículo al reservar | 0.9 s | `--muelle` |
| Barra de batería que se llena | 1 s | `--muelle` |
| Fundidos de color | 0.3 a 0.4 s | `ease` |

Reglas:
- Todo lo pulsable se encoge a `scale(.96)` en `:active` y vuelve con el muelle.
- En hover, las tarjetas suben 3px (`translateY(-3px)`) y ganan opacidad.
- Un único momento orquestado por pantalla: la reserva. No hay animaciones de entrada al hacer scroll.
- Las listas, al pintarse o filtrarse, entran escalonadas: cada elemento sube 12px y aparece, con un retraso de 45 ms por posición (`animation-delay: calc(var(--i) * 45ms)`).
- Los números importantes cuentan hacia arriba al aparecer. La batería va de 0 a su valor en 0.8 s con ease-out cúbico (`1 - (1 - k)^3`).
- `prefers-reduced-motion: reduce` desactiva todas las animaciones y transiciones, sin excepción:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```
Con reducción de movimiento, el fondo no flota, el andén no gira con el ratón y los números aparecen ya con su valor.

## 6. Estructura de la pantalla de estación (escritorio)
Ancho máximo del contenido: 1280px, centrado, con 16px de margen lateral.

```
+--------------------------------------------------------------------------+
| [logo] BiciCampus   ( Estaciones | Mis viajes | Incidencias )  [Bono plus (M)] |  barra flotante
+--------------------------------------------------------------------------+
Ágora (h1 grande)                                                    Ahora
datos de la estación que dé la API                                   09:10
[anillo Ágora] [anillo Biblioteca General] [anillo ETSINF] [anillo ETSID]   fila de estaciones
+-----------------------------------------------+  +--------------------+
| Andén                              leyenda    |  | Ficha del vehículo |
|                                               |  | P-001 (grande)     |
|          ANDÉN ISOMÉTRICO EN 3D               |  | datos              |
|                                               |  | [ Reservar P-001 ] |
|                                               |  | reserva activa     |
+-----------------------------------------------+  +--------------------+
+--------------------------------------------------------------------------+
| Vehículos aquí (Todos|Bicis|Patinetes) [o Solo libres]  Batería mínima ---o--- |
| [tarjeta] [tarjeta] [tarjeta] [tarjeta]                                    |
+--------------------------------------------------------------------------+
```

| Parámetro | Valor |
|---|---|
| Rejilla principal | `grid-template-columns: 1fr 360px; gap: 20px` |
| Panel del andén | alto mínimo 460px |
| Por debajo de 1000px | una columna, sin pestañas en la barra, sin texto del bono, andén a `scale: .8` |
| Por debajo de 1000px, escena | alto mínimo 300px |

- Todo alineado a la izquierda salvo la hora (a la derecha) y los textos de estado vacío (centrados).
- En móvil el andén entero tiene que caber en su panel. En la captura de móvil de la maqueta se corta por la derecha: eso es un fallo de la maqueta, no se copia.

## 7. Componentes

### 7.1 Barra superior
- `position: sticky; top: 16px`, flotante, radio 999px, material vidrio. Relleno `8px 8px 8px 18px`.
- Izquierda: logo de 30px (cuadrado `--azul` de radio 9px, bici dibujada en `--blanco` y una rueda en `--verde-2`) y la palabra BiciCampus en Barlow 700 21px.
- Centro: pestañas dentro de una pista `--blanco-35`. La activa tiene una píldora `--blanco` con `--sombra-pildora` que se desliza a la pestaña pulsada con el muelle (0.5 s en `left` y `width`). Texto inactivo `--tinta-2`, activo `--tinta`.
- Derecha: píldora `--blanco-45` con el bono del usuario demo ("Bono básico", "Bono plus" o "Sin bono") y un avatar circular de 34px con degradado de 135 grados de `--azul-2` a `--verde-2` y la inicial en `--blanco`.

### 7.2 Fila de estaciones
- Fila horizontal con scroll y sin barra visible (`scrollbar-width: none`).
- Cada estación es una tarjeta de vidrio (radio 22px) con:
  - un anillo de progreso de 46px: vehículos libres sobre docks, trazo de 5px `--verde` sobre pista `--tinta-10`, con el número de libres en el centro;
  - el nombre en Barlow 600 17px;
  - debajo "libres de N" en 13px `--tinta-2`.
- La activa tiene fondo `--blanco-85` y `aria-pressed="true"`.
- Una estación no operativa va al 60 % de opacidad, con el anillo vacío en `--rojo`, un 0 en el centro y "Cerrada" debajo. `ST-09` no sale en la lista de la API, así que este caso solo aparece si la API devuelve una estación no operativa.
- Al cambiar de estación, el andén gira 14 grados y vuelve con el muelle, para que se note el cambio.

### 7.3 Andén isométrico (el protagonista)
Escena y losa:
```css
.escena { perspective: 1600px; }
.anden {
  transform-style: preserve-3d;
  transform: rotateX(58deg) rotateZ(calc(-40deg + var(--giro, 0deg)));
  scale: 1.32;
  transition: transform .8s var(--muelle);
  display: flex; gap: 16px; padding: 28px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--vidrio-borde), var(--blanco-35));
  box-shadow: var(--sombra-anden);
}
```
- `--giro` sigue al ratón: va de -5 a +5 grados según la posición horizontal dentro del panel. Al salir, vuelve a 0 con el muelle.
- Las estaciones de la semilla tienen de 12 a 16 docks. El andén pone como máximo 8 docks por fila; con más, la losa tiene dos filas. El dock 1 queda delante a la izquierda.

Dock (caja 3D):

| Parte | Valor |
|---|---|
| Tamaño | 64 x 100px, 14px de alto |
| Tapa | degradado de 160 grados de `--dock-tapa-1` a `--dock-tapa-2`, radio 12px |
| Frente | `--dock-frente` |
| Lado | `--dock-lado` |
| Luz en la tapa | 26 x 5px, radio 9px, 8px desde arriba |
| Número | Barlow 700 15px `--tinta-2`, 30px debajo del dock |

| Estado del dock | Luz |
|---|---|
| Libre | `--verde-2` con resplandor `0 0 14px 2px` |
| Reservado | `--ambar` con resplandor |
| Averiado | `--rojo` con resplandor y parpadeo cada 1.4 s (`steps(2)`, opacidad .35) |
| Vacío | `--dock-luz-apagada`, sin resplandor |

Vehículo (caja 3D encima del dock):

| Parte | Valor |
|---|---|
| Tamaño | 46 x 70px, 22px de alto |
| Tapa | degradado de `--blanco` a `--veh-tapa-2`, radio 12px, con el icono (sección 8) en `--tinta` |
| Caras | colores de la tabla de vehículos de la sección 2 |
| Sombra | `--tinta-35` con `blur(6px)`, invisible salvo al reservar |

Interacción:

| Situación | Efecto |
|---|---|
| Hover sobre un dock con vehículo | el vehículo sube 10px |
| Seleccionado | sube 14px; tapa del dock de `--dock-sel-1` a `--dock-sel-2`, borde interior 2.5px `--azul-2` y halo `0 0 30px var(--azul-2-50)` |
| Reservar | sube 60px con el muelle en 0.9 s, aparece su sombra sobre el dock y sale una onda ámbar |
| Dock vacío | solo la caja, sin vehículo |

Onda ámbar: borde de 3px `--ambar`, radio 16px, escala de 0.9 a 1.7 y se desvanece en 1.1 s con `ease-out`. Se quita del DOM al acabar.

### 7.4 Ficha del vehículo (columna derecha)
- Chip `--blanco-60` en píldora con un punto de 10px del color del estado y el tipo: "Bici mecánica" o "Patinete eléctrico".
- Identificador enorme (72px, sección 3).
- Rejilla de datos en dos columnas, cada dato en `--blanco-55` con radio 18px; etiqueta 13px `--tinta-2` y valor Barlow 700 22px:
  - Dock.
  - Estado: la palabra (Libre, Reservado, Averiado) en su token `-texto`.
  - Batería, en las dos columnas: número que cuenta y barra de 10px sobre pista `--tinta-08`. Degradado de `--verde` a `--verde-2`; por debajo del 20 %, de `--rojo-2` a `--rojo`. Se llena con el muelle en 1 s. En bicis: "Sin motor, sin batería".
- Botón principal "Reservar P-001" (siempre con el identificador):

| Propiedad | Valor |
|---|---|
| Fondo | degradado vertical de `--azul-2` a `--azul` |
| Texto | `--blanco`, Barlow 700 21px |
| Radio y relleno | 20px, 18px |
| Sombra | `--sombra-boton`; en hover `--sombra-boton-hover` |
| Hover | brillo diagonal (`--blanco-35` a 110 grados) que lo recorre de izquierda a derecha en 0.9 s |
| Magnético | sigue al ratón un 8 % en horizontal y un 18 % en vertical, medido desde el centro; vuelve al salir |
| `:active` | `scale(.96)` |
| Deshabilitado | fondo `--tinta-18`, texto `--tinta-50`, sin sombra ni brillo |

- Debajo, una línea de 14px `--tinta-2` centrada. O explica lo que pasa al reservar, o explica por qué no se puede, según el `code` real de la API:

| Caso | Texto |
|---|---|
| Se puede reservar | "Se guarda para ti 10 minutos. Incluido en tu bono." (sin bono, el texto de la tarifa que diga E3) |
| `BATERIA_INSUFICIENTE` | "Necesita al menos un 20 % de batería para salir." |
| `FUERA_DE_SERVICIO` | "Tiene una incidencia abierta. Mantenimiento ya está avisado." |
| `VEHICULO_NO_DISPONIBLE` | "Otra persona la tiene reservada." |
| Reservado por ti | "Ya es tuya. Te espera en el dock 3." |

- Estado vacío: "Toca un vehículo del andén para ver su ficha."
- Estación cerrada: "Esta estación está cerrada. Prueba con otra de arriba."

### 7.5 Tarjeta de reserva activa
- Aparece bajo la ficha con una entrada de muelle: sube 16px y escala desde .96, en 0.7 s.
- Fondo: degradado de 135 grados de `--reserva-fondo` a `--blanco-55`. Borde interior de 1px `--ambar-40`. Radio 22px.
- Izquierda: cuenta atrás circular de 76px. Trazo de 6px `--ambar`, extremos redondeados, sobre pista `--tinta-10`, que se vacía. En el centro `mm:ss` en Barlow 700 19px con `tabular-nums`.
- Derecha: "P-001 es tuya" en Barlow 700 20px y debajo, en 13.5px `--tinta-2`: "Ve al dock y desbloquéala antes de que se acabe el tiempo."
- La duración sale de la API (10 minutos, E2-R6) y el tiempo restante se calcula con el reloj de la app. Ejemplo al empezar: `10:00`.

### 7.6 Lista de vehículos
- Panel de vidrio con relleno `20px 22px` y título "Vehículos aquí" (h2). En la misma línea:
  - Control segmentado Todos, Bicis, Patinetes, en pista `--blanco-40` con píldora `--blanco` deslizante.
  - Interruptor "Solo libres": pista de 42 x 24px `--tinta-15`, bolita `--blanco` de 18px que se desliza 18px con el muelle. Activo: pista `--verde-2`.
  - Deslizador "Batería mínima" a la derecha, de 130px, con `accent-color: var(--azul-2)` y el valor ("20 %") en Barlow 700 16px.
- Tarjetas en rejilla `repeat(auto-fill, minmax(250px, 1fr))` con 10px de separación. Cada una:

| Parte | Valor |
|---|---|
| Fondo | `--blanco-50`, radio 20px, relleno `12px 14px` |
| Icono | cuadrado de 42px, radio 14px; bici en `--ico-bici` con trazo `--azul`, patinete en `--ico-patinete` con trazo `--patinete-lado` |
| Identificador | Barlow 700 19px, `white-space: nowrap` |
| Debajo | "Dock 3" y la batería si la tiene ("Dock 3, 100 %"), 13px `--tinta-2` |
| Píldora de estado | a la derecha; fondo `color-mix(in srgb, <color del estado> 16%, var(--blanco))`, texto en el token `-texto`, Barlow 600 13px |
| Hover | sube 3px, fondo `--blanco-80`, `--sombra-tarjeta-hover` |
| Seleccionada | fondo `--blanco` y borde interior de 2px `--azul-2` |

- Sin resultados: "Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima."

### 7.7 Aviso (toast)
- Píldora de vidrio abajo en el centro, a 24px del borde. Entra desde abajo (90px y escala .9) con el muelle en 0.6 s, dura 2.8 s y sale.
- Círculo de 28px `--ambar` con una marca de verificación en SVG en `--blanco`, y el texto en negrita: "P-001 reservada en el dock 3".
- El verbo coincide con el botón: Reservar, reservada.

### 7.8 Errores de la API
- Mismo patrón que el aviso, con círculo `--rojo`.
- El texto explica qué ha pasado y qué hacer. Sin disculpas y sin el `code` en crudo. Ejemplos:
  - `BATERIA_INSUFICIENTE`: "Este patinete necesita al menos un 20 % de batería."
  - `VEHICULO_NO_DISPONIBLE`: "Esa bici la acaba de reservar otra persona. Elige otra."
  - `ESTACION_NO_OPERATIVA`: "Esta estación está cerrada. Prueba con otra."

## 8. Iconos
Dibujados en SVG con trazo de 2.6px, extremos redondeados y `currentColor`, en vista cenital (desde arriba), porque se ven sobre la tapa del vehículo. `viewBox="0 0 30 48"`, sin relleno.

Bici: dos ruedas de radio 7, cuadro vertical y manillar.
```html
<svg viewBox="0 0 30 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
  <circle cx="15" cy="10" r="7"/><circle cx="15" cy="38" r="7"/><path d="M15 10v28M9 22h12"/>
</svg>
```
Patinete: dos ruedas de radio 4, plataforma vertical y manillar.
```html
<svg viewBox="0 0 30 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
  <circle cx="15" cy="6" r="4"/><circle cx="15" cy="42" r="4"/><path d="M15 10v28M8 26h14"/>
</svg>
```
- Tamaño: 30 x 48px en la tapa del vehículo; 22 x 30px en la lista.
- Nada de librerías de iconos genéricas para estos dos.
- El logo de la barra lleva sus colores por token (`fill="var(--azul)"`), no en hex.

## 9. Accesibilidad (obligatorio)
- Foco visible en todo: `outline: 2.5px solid var(--azul-2); outline-offset: 3px`.
- El contenedor del andén es `role="group"` con un `aria-label` que resume la estación con los datos de la API. Formato: "Acceso Camino de Vera: 16 docks, 6 libres, 0 reservados, 1 averiado".
- Cada dock con vehículo es un `<button>` con `aria-label` "P-001, dock 3, libre" (identificador, dock y estado en palabra).
- Los docks vacíos no son botones enfocables: sin `tabindex` y fuera del orden de tabulación.
- Las píldoras de filtro y las estaciones usan `aria-pressed`. Las pestañas usan `aria-current="page"`.
- El aviso y los errores son `role="status"`.
- El color nunca es la única señal: cada estado lleva también su palabra (Libre, Reservado, Averiado).
- Texto mínimo de 13px.
- El andén 3D es decorativo respecto a la lista: todo lo que se hace en el andén se puede hacer también desde la lista con teclado.
- Fondo, grano y manchas llevan `aria-hidden="true"`.

## 10. Textos
- Tuteo, frases cortas, sin tecnicismos. En pantalla "Libre", no "DISPONIBLE" (el valor de la API sigue siendo `DISPONIBLE`).

| Valor de la API | En pantalla |
|---|---|
| `DISPONIBLE` | Libre |
| `RESERVADO` | Reservado |
| `AVERIADO` | Averiado |
| `BICI` | Bici mecánica |
| `PATINETE` | Patinete eléctrico |
| `BONO_BASICO` | Bono básico |
| `BONO_PLUS` | Bono plus |

- Botones con verbo y objeto: "Reservar B-004", "Desbloquear", "Cancelar reserva".
- Los estados vacíos invitan a actuar.
- Nada de signos de exclamación ni emojis.

## 11. Entrega del change `-web`
- `tokens.css` contiene la lista de la sección 2 y las fuentes de la sección 3.
- `.vidrio`, `--muelle` y la regla de `prefers-reduced-motion` viven en un CSS global importado una vez.
- `FilaDocks` pasa a ser el andén de la sección 7.3 y la página `/estilo` muestra los componentes de la sección 7 con datos de la semilla.
- El revisor pasa la comprobación visual de abajo y busca colores sueltos fuera de `tokens.css`:

```bash
grep -rnE '#[0-9A-Fa-f]{3,8}\b|rgba?\(|\b(white|black)\b' apps/web/src --include=*.css --include=*.tsx | grep -v 'estilo/tokens.css'
```
El resultado tiene que estar vacío.

## 12. Comprobación visual
El revisor verifica mirando la pantalla, en escritorio y en móvil:
1. La pantalla se parece a `docs/diseno/maqueta-escritorio.png`: fondo claro con manchas de color, paneles de vidrio y el andén en 3D como protagonista.
2. Las manchas del fondo se mueven muy despacio y se ve el grano encima.
3. Al mover el ratón por un panel, un brillo blanco sigue al puntero.
4. Al mover el ratón por el andén, el andén gira un poco; al salir, vuelve con un rebote.
5. Al pulsar otra pestaña o filtro, la píldora blanca se desliza hasta él con un rebote.
6. Al reservar, el vehículo sube, deja su sombra sobre el dock, sale una onda ámbar y aparece la cuenta atrás desde `10:00`.
7. El aviso "P-001 reservada en el dock 3" entra desde abajo y desaparece a los 3 segundos.
8. La hora de la cabecera es la del reloj de la app (`X-Reloj`), no la del ordenador.
9. Cada estado se lee con su palabra y no solo con su color; la píldora "Reservado" se lee bien.
10. Con reducción de movimiento activada en el sistema, no se mueve nada.
