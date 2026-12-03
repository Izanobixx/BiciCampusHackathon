// Lanza API y web a la vez para que npm run dev funcione igual en Windows, Linux y Mac.
import { spawn } from "node:child_process";

const shell = process.platform === "win32";
const hijos = ["apps/api", "apps/web"].map((ws) =>
  spawn("npm", ["run", "dev", "-w", ws], { stdio: "inherit", shell }),
);

let saliendo = false;
function parar(codigo) {
  if (saliendo) return;
  saliendo = true;
  for (const h of hijos) {
    if (h.exitCode === null) h.kill();
  }
  process.exit(codigo ?? 0);
}

for (const h of hijos) {
  h.on("exit", (codigo) => parar(codigo ?? 1));
  h.on("error", () => parar(1));
}
process.on("SIGINT", () => parar(0));
process.on("SIGTERM", () => parar(0));
