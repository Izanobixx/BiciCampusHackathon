Closes #

## Change
Nombre del change (por ejemplo, e2-reservar) y una frase sobre lo que entrega.

## Historias y reglas
| historia | reglas que cubre |
|---|---|
| US-n | Ex-Rn, Ex-Rm |

## Decisiones aplicadas
D-xxx, D-yyy (o "ninguna"). Si el change necesitó una decisión nueva, enlázala en docs/memoria/decisiones.md.

## QA
Salida de node scripts/estado.mjs para este change. Debe decir spec INTACTO, tests INTACTO y QA APROBADO (diff vigente).

```
change <nombre>: spec INTACTO, tests INTACTO, QA APROBADO (diff vigente), intentos en rojo n/3
```

Informe del revisor: docs/trabajo/qa-<change>.md

## Capturas (solo en un change -web)
Móvil (390x844) y escritorio (1280x800) de cada pantalla, desde docs/trabajo/capturas/<change>/.

## Comprobación
- [ ] La PR la abre y la fusiona una persona distinta de quien lanzó /construir.
- [ ] El diff no toca .claude/, scripts/ ni test/sistema/.
- [ ] npm test en verde.
