# Reconciliación CR2

| regla | clase | usar | pregunta |
|---|---|---|---|
| CR2-W8 | COMPLEMENTARIA | A-21, A-22, A-23, A-24, A-25, A-26, A-27, B-47, B-48, B-49, B-50, B-51, B-52, B-53, B-54, B-55, B-56, B-95, B-96, B-97, B-98, B-99, B-100, B-101, B-102, B-103, B-104, B-105, B-106, B-107, B-108, B-109, B-110, B-111, B-112 | - |
| CR2-W9 | CONFLICTO | B-57, B-58, B-59, B-60, B-61, B-62, B-113 | - |

## Motivos
- CR2-W8: A y B coinciden en los casos comunes (REPONER, RETIRAR, RECOGER y RECARGAR, con los mismos status y codes). A aporta el caso de bici RESERVADO (A-22) y el de VEHICULOS_INSUFICIENTES (A-27). B aporta límite de capacidad, AVERIADO, RETIRAR a estación llena, RECOGER a estación llena y RECOGER ya recogido. Todos los codes salen de la épica (W8). Ninguno es incompatible.
- CR2-W9: resuelto con la opción A (la tarea se completa con al menos 1 vehículo, sin exigir la cantidad) por D-095. Se usan las filas de B, ya reescritas con la decisión; A-28 (409 con 1 vehículo) queda descartada.
- CR2-W9: B-60 ya lleva 409 VEHICULO_NO_DISPONIBLE (D-094).

## Recuento
- forma: 0
- complementarias: 1
- inventadas: 0
- conflictos: 1
- huecos: 0
