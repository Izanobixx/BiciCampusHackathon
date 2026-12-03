const dos = (n: number) => String(n).padStart(2, "0");

/** mm:ss que quedan hasta expiraEn (mínimo 00:00); fechas ISO y ahora en ms. */
export function cuentaAtras(expiraEn: string, ahora: number): string {
  const s = Math.max(0, Math.ceil((Date.parse(expiraEn) - ahora) / 1000));
  return `${dos(Math.floor(s / 60))}:${dos(s % 60)}`;
}

/** hh:mm:ss transcurridos desde inicio. */
export function cronometro(inicio: string, ahora: number): string {
  const s = Math.max(0, Math.floor((ahora - Date.parse(inicio)) / 1000));
  return `${dos(Math.floor(s / 3600))}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
}
