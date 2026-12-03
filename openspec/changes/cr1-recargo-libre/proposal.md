# Propuesta: cr1-recargo-libre

## Por qué
El CR1 permite devolver un patinete en una zona libre. Esa comodidad cuesta 1,00 € (`recargoLibreCent`, [CR1-C5]) y hay que decir cómo se combina con el bono, el tope diario, el recargo por exceso y las incidencias GRAVE. El primer change (cr1-devolucion-libre) ya trae la devolución en zona y suma el recargo de forma simple; este cierra las reglas de cobro (D-053, D-061, D-065).

## Qué cambia
- Capacidad `tarifas`, ADDED: recargo libre de 100 céntimos sumado a `recargoCent`; una GRAVE del titular lo anula (E4-R7 gana); una GRAVE ajena no anula el cobro y deja el patinete AVERIADO en su zona; el tope diario no cuenta el recargo libre.
- MODIFIED [E3-R3]: el tope aplica igual en zona y excluye el recargo libre. MODIFIED [E3-R4]: en zona, `recargoCent` = recargo por exceso + recargo libre; en estación nunca hay recargo libre.
- Código: `cobroLibre` y `estadoAlDevolverLibre` en el dominio y ajuste de POST /api/prestamos/:id/devolver.

## Historias y reglas
- US-135, US-136 (NUEVA): CR1-C4, CR1-C5.
- US-44, US-45 (E3-R3) y US-46 (E3-R4), MODIFICADA: solo escenarios nuevos con `zonaId`; los existentes se repiten en el MODIFIED para no perder texto al archivar.

## Impacto
- `prestamos`: usa la devolución en zona de cr1-devolucion-libre (depende de él, ya archivado).
- `incidencias`: E4-R7 y D-061 se ejercitan desde el cobro; sus requisitos no cambian.
- Tests con etiqueta [E3-R3] y [E3-R4] siguen valiendo; los escenarios de recargo libre de cr1-devolucion-libre (US-35 CA13) no se solapan.
