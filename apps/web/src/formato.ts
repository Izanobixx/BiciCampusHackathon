const dos = (n: number) => String(n).padStart(2, "0");

/** mm:ss que quedan hasta expiraEn (mínimo 00:00); fechas ISO y ahora en ms. */
export function cuentaAtras(expiraEn: string, ahora: number): string {
  const s = Math.max(0, Math.ceil((Date.parse(expiraEn) - ahora) / 1000));
  return `${dos(Math.floor(s / 60))}:${dos(s % 60)}`;
}

/** 0-100 con un decimal y coma: "98,7 %". */
export const porcentaje1 = (n: number) => `${n.toFixed(1).replace(".", ",")} %`;

/** Céntimos a euros: "1,50 €". */
export const euros = (cent: number) => `${(cent / 100).toFixed(2).replace(".", ",")} €`;

/** dd/mm en Europe/Madrid. */
export const diaMes = (ms: number) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit" }).format(ms);

/** hh:mm:ss transcurridos desde inicio. */
export function cronometro(inicio: string, ahora: number): string {
  const s = Math.max(0, Math.floor((ahora - Date.parse(inicio)) / 1000));
  return `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
}
