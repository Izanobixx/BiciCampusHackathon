import { PaginaEstilo } from "./estilo/PaginaEstilo";

export function App() {
  // Sin router: la muestra de estilo se ve solo en /estilo.
  if (location.pathname === "/estilo") return <PaginaEstilo />;
  return <h1>BiciCampus</h1>;
}
