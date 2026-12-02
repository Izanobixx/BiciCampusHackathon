import { FilaDocks, type VehiculoDock } from "./FilaDocks";
import "./tokens.css";
import "./PaginaEstilo.css";

// Datos de ejemplo escritos aquí: esta página no llama a la API.
const bici = (n: number): VehiculoDock => ({ id: `B-0${n}`, tipo: "BICI", estado: "DISPONIBLE" });
const pat = (n: number, bateria: number, baja = false): VehiculoDock => ({
  id: `P-0${n}`, tipo: "PATINETE", estado: "DISPONIBLE", bateria, bateriaBaja: baja,
});
const roto: VehiculoDock = { id: "B-060", tipo: "BICI", estado: "AVERIADO" };

const ESTACIONES: { nombre: string; texto: string; capacidad: number; vehiculos: VehiculoDock[]; reservando?: string }[] = [
  { nombre: "Estación a medias", texto: "5 bicis, 2 patinetes y 1 averiado", capacidad: 12,
    vehiculos: [bici(1), bici(2), bici(3), bici(4), bici(5), pat(11, 80), pat(12, 40), roto] },
  { nombre: "Estación vacía", texto: "Sin vehículos", capacidad: 12, vehiculos: [] },
  { nombre: "Estación llena", texto: "12 vehículos", capacidad: 12,
    vehiculos: [bici(1), bici(2), bici(3), bici(4), bici(5), bici(6), pat(1, 100), pat(2, 76), pat(3, 52), pat(4, 28), bici(7), bici(8)] },
  { nombre: "Batería baja", texto: "P-018 con 19 % de batería, en ámbar", capacidad: 6,
    vehiculos: [pat(16, 36), pat(17, 20), pat(18, 19, true), pat(19, 10, true), pat(20, 5, true)] },
  { nombre: "Reservando P-017", texto: "El vehículo sale de su dock y queda marcado", capacidad: 6,
    vehiculos: [bici(1), pat(17, 60), pat(18, 90)], reservando: "P-017" },
];

export function PaginaEstilo() {
  return (
    <main className="pagina-estilo">
      <header>
        <h1>BiciCampus</h1>
        <p>Muestra del sistema de diseño: la fila de docks en todos sus estados.</p>
      </header>
      {ESTACIONES.map((e) => (
        <section key={e.nombre} className="estacion-ejemplo">
          <h2>{e.nombre}</h2>
          <FilaDocks capacidad={e.capacidad} vehiculos={e.vehiculos} reservando={e.reservando} />
          <p>{e.texto}</p>
        </section>
      ))}
      <section className="estacion-ejemplo">
        <h2>Leyenda</h2>
        <p>Bloque oscuro: bici. Nivel que sube: patinete, ámbar si la batería es baja. Hueco hundido con borde verde: libre. Franja roja: averiado.</p>
        <button type="button" className="boton">Reservar P-017</button>
      </section>
    </main>
  );
}
