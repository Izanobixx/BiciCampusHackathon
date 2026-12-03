import type { Vehiculo } from "../api";
import { TarjetaVehiculo } from "../paginas/TarjetaVehiculo";
import { FilaDocks, type VehiculoDock } from "./FilaDocks";
import "./tokens.css";
import "./global.css";
import "./PaginaEstilo.css";

// Muestra del sistema de diseño (docs/diseno.md §7). Datos de la semilla escritos aquí: no llama a la API.
const bici = (n: string, estado: Vehiculo["estado"] = "DISPONIBLE"): VehiculoDock => ({ id: `B-${n}`, tipo: "BICI", estado });
const pat = (n: string, estado: Vehiculo["estado"] = "DISPONIBLE"): VehiculoDock => ({ id: `P-${n}`, tipo: "PATINETE", estado });

const AGORA: VehiculoDock[] = [
  ...["001", "002", "003", "004", "005", "006", "007", "008", "009", "010"].map((n) => bici(n)),
  pat("001"), pat("002"), pat("003"), pat("004"),
];
const ESTADOS: VehiculoDock[] = [bici("001"), pat("002"), bici("003", "RESERVADO"), bici("060", "AVERIADO")];

const TARJETAS: Vehiculo[] = [
  { id: "B-001", tipo: "BICI", estacionId: "ST-01", estado: "DISPONIBLE", bateria: null, reservable: true, bateriaBaja: false },
  { id: "P-017", tipo: "PATINETE", estacionId: "ST-06", estado: "DISPONIBLE", bateria: 20, reservable: true, bateriaBaja: false },
  { id: "P-018", tipo: "PATINETE", estacionId: "ST-07", estado: "DISPONIBLE", bateria: 19, reservable: false, bateriaBaja: true },
  { id: "B-060", tipo: "BICI", estacionId: "ST-08", estado: "AVERIADO", bateria: null, reservable: false, bateriaBaja: false },
];

export function PaginaEstilo() {
  return (
    <main className="estilo">
      <h1>Andén de cristal</h1>
      <section className="vidrio muestra" aria-labelledby="m-anden">
        <h2 id="m-anden">Andén de Ágora</h2>
        <FilaDocks nombre="Ágora" capacidad={16} vehiculos={AGORA} />
      </section>
      <section className="vidrio muestra" aria-labelledby="m-estados">
        <h2 id="m-estados">Estados del dock</h2>
        <FilaDocks nombre="Acceso Camino de Vera" capacidad={8} vehiculos={ESTADOS} />
      </section>
      <section className="vidrio muestra" aria-labelledby="m-tarjetas">
        <h2 id="m-tarjetas">Tarjetas de vehículo</h2>
        <ul className="tarjetas">
          {TARJETAS.map((v) => (
            <TarjetaVehiculo key={v.id} v={v} />
          ))}
        </ul>
      </section>
    </main>
  );
}
