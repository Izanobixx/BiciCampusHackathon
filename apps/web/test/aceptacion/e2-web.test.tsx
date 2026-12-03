import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../src/App';

// ---------------------------------------------------------------------------
// Arnés: fetch con estado (design.md, "Arnés de test"). Responde por URL y método
// y actualiza sus datos tras cada POST. Hora: Date/setInterval simulados.
// ---------------------------------------------------------------------------

type Resp = [number, unknown];
type Peticion = { metodo: string; ruta: string; usuario: string | null; cuerpo: any };

type Estacion = {
  id: string;
  nombre: string;
  activa: boolean;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: 'VACIA' | 'NORMAL' | 'LLENA';
};

function est(id: string, nombre: string, over: Partial<Estacion> = {}): Estacion {
  return {
    id,
    nombre,
    activa: true,
    capacidad: 16,
    bicisDisponibles: 5,
    patinetesDisponibles: 2,
    docksLibres: 9,
    semaforo: 'NORMAL',
    ...over,
  };
}

const OCHO: Estacion[] = [
  est('ST-08', 'Acceso Camino de Vera'),
  est('ST-01', 'Ágora'),
  est('ST-06', 'Área Deportiva'),
  est('ST-02', 'Biblioteca General'),
  est('ST-07', 'CPI', { docksLibres: 0, semaforo: 'LLENA' }),
  est('ST-05', 'ETSA'),
  est('ST-04', 'ETSID'),
  est('ST-03', 'ETSINF'),
];

type Veh = {
  id: string;
  tipo: 'BICI' | 'PATINETE';
  estacionId: string | null;
  estado: 'DISPONIBLE' | 'RESERVADO' | 'AVERIADO' | 'EN_USO';
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
  reservadoPor: string | null;
  reservaMin: number;
};

function veh(id: string, over: Partial<Veh> = {}): Veh {
  const esBici = id.startsWith('B-');
  return {
    id,
    tipo: esBici ? 'BICI' : 'PATINETE',
    estacionId: 'ST-01',
    estado: 'DISPONIBLE',
    bateria: esBici ? null : 88,
    reservable: true,
    bateriaBaja: false,
    reservadoPor: null,
    reservaMin: 10,
    ...over,
  };
}

const h = (hms: string) => `2026-12-01T${hms.length === 5 ? hms + ':00' : hms}+01:00`;

function reservaActual(vehiculoId: string, expiraEn: string) {
  return { tipo: 'RESERVA', reserva: { id: 'r-1', vehiculoId, creadaEn: h('09:10'), expiraEn } };
}
function prestamoActual(vehiculoId = 'B-001', inicio = h('09:10'), origen = 'ST-01') {
  return {
    tipo: 'PRESTAMO',
    prestamo: { id: 'pr-1', codigo: 'BC-0001', vehiculoId, estacionOrigenId: origen, inicio },
  };
}

type Opciones = {
  usuario?: string;
  ruta: string;
  ahora: string;
  vehiculos?: Veh[];
  actual?: unknown;
  estaciones?: Estacion[];
  minutos?: number;
  post?: Partial<Record<'reservar' | 'desbloquear' | 'devolver', (c: Ctx, id: string, cuerpo: any) => Resp>>;
};

type Ctx = {
  usuario: string;
  vehiculos: Record<string, Veh>;
  actual: unknown;
  estaciones: Estacion[];
  peticiones: Peticion[];
  ahoraApi: () => number;
};

function montar(o: Opciones): Ctx {
  const usuario = o.usuario ?? 'u1';
  localStorage.setItem('usuario', usuario);
  history.pushState({}, '', o.ruta);
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  const t0 = Date.now();
  const base = new Date(o.ahora).getTime();
  const ctx: Ctx = {
    usuario,
    vehiculos: Object.fromEntries((o.vehiculos ?? []).map((v) => [v.id, v])),
    actual: o.actual ?? null,
    estaciones: o.estaciones ?? OCHO,
    peticiones: [],
    ahoraApi: () => base + (Date.now() - t0),
  };
  const nombre = (id: string | null) => ctx.estaciones.find((e) => e.id === id)?.nombre ?? id;

  const porDefecto = {
    reservar: (c: Ctx, id: string): Resp => {
      const v = c.vehiculos[id];
      v.estado = 'RESERVADO';
      v.reservadoPor = c.usuario;
      const expiraEn = new Date(c.ahoraApi() + 10 * 60000).toISOString();
      c.actual = reservaActual(id, expiraEn);
      return [201, { reserva: { id: 'r-1', vehiculoId: id, estado: 'ACTIVA', creadaEn: new Date(c.ahoraApi()).toISOString(), expiraEn } }];
    },
    desbloquear: (c: Ctx, id: string): Resp => {
      const v = c.vehiculos[id];
      const origen = v.estacionId ?? 'ST-01';
      v.estado = 'EN_USO';
      v.estacionId = null;
      v.reservadoPor = null;
      c.actual = prestamoActual(id, new Date(c.ahoraApi()).toISOString(), origen);
      return [201, { prestamo: { id: 'pr-1', codigo: 'BC-0001', estado: 'EN_CURSO', vehiculoId: id, estacionOrigenId: origen } }];
    },
    devolver: (c: Ctx, _id: string, cuerpo: any): Resp => {
      c.actual = null;
      return [200, { minutos: o.minutos ?? 40, prestamo: { id: 'pr-1', codigo: 'BC-0001', estado: 'FINALIZADO', estacionDestinoId: cuerpo?.estacionId } }];
    },
  };

  const responder = (metodo: string, ruta: string, cuerpo: any): Resp => {
    if (metodo === 'GET' && ruta === '/api/salud') return [200, { ok: true, ahora: new Date(ctx.ahoraApi()).toISOString() }];
    if (metodo === 'GET' && ruta === '/api/estaciones') {
      return [200, { total: ctx.estaciones.length, estaciones: ctx.estaciones }];
    }
    if (metodo === 'GET' && ruta === '/api/prestamos/actual') return [200, ctx.actual];
    const g = ruta.match(/^\/api\/vehiculos\/([^/]+)$/);
    if (metodo === 'GET' && g) {
      const v = ctx.vehiculos[decodeURIComponent(g[1])];
      return v ? [200, { ...v }] : [404, { code: 'NO_ENCONTRADO', message: 'No existe.' }];
    }
    const p = ruta.match(/^\/api\/vehiculos\/([^/]+)\/(reservar|desbloquear)$/);
    if (metodo === 'POST' && p) {
      const acc = p[2] as 'reservar' | 'desbloquear';
      return (o.post?.[acc] ?? porDefecto[acc])(ctx, decodeURIComponent(p[1]), cuerpo);
    }
    const d = ruta.match(/^\/api\/prestamos\/([^/]+)\/devolver$/);
    if (metodo === 'POST' && d) return (o.post?.devolver ?? porDefecto.devolver)(ctx, decodeURIComponent(d[1]), cuerpo);
    if (metodo === 'POST' && ruta === '/api/mantenimiento/ejecutar') {
      for (const v of Object.values(ctx.vehiculos)) {
        if (v.estado === 'RESERVADO') {
          v.estado = 'DISPONIBLE';
          v.reservadoPor = null;
        }
      }
      ctx.actual = null;
      return [200, { reservasCaducadas: 1, prestamosExcedidos: 0 }];
    }
    return [404, { code: 'NO_ENCONTRADO', message: `Ruta no simulada: ${metodo} ${ruta}` }];
  };

  vi.stubGlobal('fetch', async (input: any, init: any = {}) => {
    const url = String(typeof input === 'string' ? input : input.url);
    const ruta = url.split('?')[0].replace(/^https?:\/\/[^/]+/, '');
    const metodo = String(init.method ?? 'GET').toUpperCase();
    const cabeceras = new Headers(init.headers ?? {});
    const cuerpo = init.body ? JSON.parse(init.body) : undefined;
    ctx.peticiones.push({ metodo, ruta, usuario: cabeceras.get('x-usuario'), cuerpo });
    const [status, datos] = responder(metodo, ruta, cuerpo);
    return { ok: status >= 200 && status < 300, status, json: async () => datos };
  });
  void nombre;
  return ctx;
}

const posts = (c: Ctx) => c.peticiones.filter((p) => p.metodo === 'POST');
const avisos = () => screen.queryAllByRole('status').map((e) => e.textContent ?? '');
const textoAvisos = () => avisos().join(' | ');
const panelPrestamo = () => screen.queryByRole('region', { name: /Tu préstamo/ });
const panelReserva = () => screen.queryByRole('region', { name: 'Tu reserva' });

async function avanzar(ms: number) {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
}

async function abrirFicha(id: string) {
  render(<App />);
  return await screen.findByRole('region', { name: `Ficha de ${id}` });
}

async function abrirEstaciones(nombrePanel: RegExp | string) {
  render(<App />);
  return await screen.findByRole('region', { name: nombrePanel });
}

const btn = (r: HTMLElement, nombre: string) => within(r).getByRole('button', { name: nombre });
const AVISO_BATERIA = 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)';
const AVISO_CADUCADA = 'Tu reserva ha caducado (RESERVA_CADUCADA)';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function reservaQueCaduca() {
  const c = montar({
    ruta: '/vehiculos/P-002',
    ahora: h('09:19:59'),
    vehiculos: [veh('P-002', { estado: 'RESERVADO', reservadoPor: 'u1', bateria: 96 })],
    actual: reservaActual('P-002', h('09:20')),
  });
  const ficha = await abrirFicha('P-002');
  expect(within(await screen.findByRole('region', { name: 'Tu reserva' })).getByText('00:01')).toBeInTheDocument();
  return { c, ficha };
}

async function prestamoEnEstaciones(over: Partial<Opciones> = {}) {
  const c = montar({
    ruta: '/estaciones',
    ahora: h('09:50'),
    vehiculos: [veh('B-001', { estado: 'EN_USO', estacionId: null })],
    actual: prestamoActual(),
    ...over,
  });
  const panel = await abrirEstaciones(/Tu préstamo BC-0001/);
  return { c, panel };
}

describe('e2-web', () => {
  it('[US-137] CA1 [E2-R2] u1 ve la ficha de P-004 DISPONIBLE con los dos botones habilitados', async () => {
    montar({ ruta: '/vehiculos/P-004', ahora: h('09:10'), vehiculos: [veh('P-004')] });
    const ficha = await abrirFicha('P-004');
    expect(within(ficha).getByText('P-004 · Patinete · Ágora · batería 88 %')).toBeInTheDocument();
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeEnabled();
    expect(btn(ficha, 'Desbloquear')).toBeEnabled();
  });

  it('[US-137] CA2 [E2-R2] u2 ve la ficha de B-060 AVERIADO con los dos botones deshabilitados', async () => {
    const c = montar({ usuario: 'u2', ruta: '/vehiculos/B-060', ahora: h('09:10'), vehiculos: [veh('B-060', { estado: 'AVERIADO', reservable: false })] });
    const ficha = await abrirFicha('B-060');
    expect(within(ficha).getByText('● AVERIADO')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
    expect(panelPrestamo()).toBeNull();
    expect(c.peticiones.filter((p) => p.usuario !== 'u2').length).toBe(0);
    expect(c.peticiones.length > 0).toBe(true);
  });

  it('[US-137] CA3 [E2-R2] u2 ve la ficha de P-003 RESERVADO por u1 con los dos botones deshabilitados', async () => {
    const c = montar({ usuario: 'u2', ruta: '/vehiculos/P-003', ahora: h('09:10'), vehiculos: [veh('P-003', { estado: 'RESERVADO', reservadoPor: 'u1', reservable: false })] });
    const ficha = await abrirFicha('P-003');
    expect(within(ficha).getByText('● RESERVADO')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
    expect(panelPrestamo()).toBeNull();
    expect(c.peticiones.filter((p) => p.usuario !== 'u2').length).toBe(0);
  });

  it('[US-137] CA4 [E2-R2] u1 ve la ficha de P-003 reservado por él con solo Desbloquear habilitado', async () => {
    montar({
      ruta: '/vehiculos/P-003',
      ahora: h('09:15'),
      vehiculos: [veh('P-003', { estado: 'RESERVADO', reservadoPor: 'u1', reservable: false })],
      actual: reservaActual('P-003', h('09:20')),
    });
    const ficha = await abrirFicha('P-003');
    expect(within(ficha).getByText('● RESERVADO')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeEnabled();
  });

  it('[US-137] CA5 [E2-R2] u2 ve la ficha de B-001 EN_USO con los dos botones deshabilitados', async () => {
    montar({ usuario: 'u2', ruta: '/vehiculos/B-001', ahora: h('09:50'), vehiculos: [veh('B-001', { estado: 'EN_USO', estacionId: null, reservable: false })] });
    const ficha = await abrirFicha('B-001');
    expect(within(ficha).getByText('● EN_USO')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
  });

  it('[US-137] CA6 [E2-R2] u1 con préstamo en curso ve la ficha de B-002 con los dos botones deshabilitados', async () => {
    montar({ ruta: '/vehiculos/B-002', ahora: h('09:50'), vehiculos: [veh('B-002')], actual: prestamoActual() });
    const ficha = await abrirFicha('B-002');
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
  });

  it('[US-137] CA7 [E2-R2] u1 con reserva activa ve la ficha de P-003 con los dos botones deshabilitados', async () => {
    montar({ ruta: '/vehiculos/P-003', ahora: h('09:15'), vehiculos: [veh('P-003')], actual: reservaActual('P-002', h('09:20')) });
    const ficha = await abrirFicha('P-003');
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
  });

  it('[US-138] CA1 [E2-R2] u1 desbloquea B-001 desde la ficha y aparece Tu préstamo', async () => {
    const c = montar({ ruta: '/vehiculos/B-001', ahora: h('09:10'), vehiculos: [veh('B-001')] });
    const ficha = await abrirFicha('B-001');
    fireEvent.click(btn(ficha, 'Desbloquear'));
    const panel = await screen.findByRole('region', { name: /Tu préstamo BC-0001/ });
    expect(posts(c).map((p) => `${p.metodo} ${p.ruta}`)).toEqual(['POST /api/vehiculos/B-001/desbloquear']);
    expect(within(panel).getByText('B-001 · desde Ágora')).toBeInTheDocument();
    expect(await within(await screen.findByRole('region', { name: 'Ficha de B-001' })).findByText('● EN_USO')).toBeInTheDocument();
    expect(within(panel).getByLabelText('Devolver en')).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Devolver' })).toBeInTheDocument();
  });

  it('[US-138] CA2 [E2-R2] u2 ve el aviso VEHICULO_NO_DISPONIBLE al reservar P-003 que u1 acaba de reservar', async () => {
    const c = montar({
      usuario: 'u2',
      ruta: '/vehiculos/P-003',
      ahora: h('09:10'),
      vehiculos: [veh('P-003')],
      post: {
        reservar: (cx) => {
          cx.vehiculos['P-003'].estado = 'RESERVADO';
          cx.vehiculos['P-003'].reservadoPor = 'u1';
          return [409, { code: 'VEHICULO_NO_DISPONIBLE', message: 'El vehículo ya no está disponible.' }];
        },
      },
    });
    const ficha = await abrirFicha('P-003');
    fireEvent.click(btn(ficha, 'Reservar 10 min'));
    expect(await within(await screen.findByRole('region', { name: 'Ficha de P-003' })).findByText('● RESERVADO')).toBeInTheDocument();
    expect(textoAvisos()).toContain('El vehículo ya no está disponible. (VEHICULO_NO_DISPONIBLE)');
    expect(posts(c).map((p) => `${p.metodo} ${p.ruta}`)).toEqual(['POST /api/vehiculos/P-003/reservar']);
    expect(posts(c)[0].usuario).toBe('u2');
  });

  it('[US-139] CA1 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-018 con batería 19', async () => {
    montar({ ruta: '/vehiculos/P-018', ahora: h('09:10'), vehiculos: [veh('P-018', { estacionId: 'ST-07', bateria: 19, bateriaBaja: true, reservable: false })] });
    const ficha = await abrirFicha('P-018');
    expect(textoAvisos()).toContain(AVISO_BATERIA);
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
  });

  it('[US-139] CA2 [E2-R5] u1 pulsa Reservar 10 min deshabilitado en P-018 y no se envía nada', async () => {
    const c = montar({ ruta: '/vehiculos/P-018', ahora: h('09:10'), vehiculos: [veh('P-018', { estacionId: 'ST-07', bateria: 19, bateriaBaja: true, reservable: false })] });
    const ficha = await abrirFicha('P-018');
    fireEvent.click(btn(ficha, 'Reservar 10 min'));
    await avanzar(0);
    expect(posts(c).length).toBe(0);
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(panelReserva()).toBeNull();
    expect(textoAvisos()).toContain(AVISO_BATERIA);
  });

  it('[US-139] CA3 [E2-R5] u1 pulsa Desbloquear deshabilitado en P-018 y no se envía nada', async () => {
    const c = montar({ ruta: '/vehiculos/P-018', ahora: h('09:10'), vehiculos: [veh('P-018', { estacionId: 'ST-07', bateria: 19, bateriaBaja: true, reservable: false })] });
    const ficha = await abrirFicha('P-018');
    fireEvent.click(btn(ficha, 'Desbloquear'));
    await avanzar(0);
    expect(posts(c).length).toBe(0);
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
    expect(panelPrestamo()).toBeNull();
    expect(textoAvisos()).toContain(AVISO_BATERIA);
  });

  it('[US-139] CA4 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-019 con batería 10', async () => {
    montar({ ruta: '/vehiculos/P-019', ahora: h('09:10'), vehiculos: [veh('P-019', { estacionId: 'ST-07', bateria: 10, bateriaBaja: true, reservable: false })] });
    const ficha = await abrirFicha('P-019');
    expect(textoAvisos()).toContain(AVISO_BATERIA);
    expect(btn(ficha, 'Reservar 10 min')).toBeDisabled();
    expect(btn(ficha, 'Desbloquear')).toBeDisabled();
    expect(within(ficha).getByText('● DISPONIBLE')).toBeInTheDocument();
  });

  it('[US-139] CA5 [E2-R5] u1 no ve aviso de batería al abrir la ficha de P-004 con batería 88', async () => {
    montar({ ruta: '/vehiculos/P-004', ahora: h('09:10'), vehiculos: [veh('P-004')] });
    const ficha = await abrirFicha('P-004');
    expect(textoAvisos()).not.toContain('BATERIA_INSUFICIENTE');
    expect(btn(ficha, 'Reservar 10 min')).toBeEnabled();
    expect(btn(ficha, 'Desbloquear')).toBeEnabled();
  });

  it('[US-138] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 desde la ficha', async () => {
    const c = montar({ ruta: '/vehiculos/P-017', ahora: h('09:10'), vehiculos: [veh('P-017', { estacionId: 'ST-06', bateria: 20 })] });
    const ficha = await abrirFicha('P-017');
    expect(btn(ficha, 'Reservar 10 min')).toBeEnabled();
    expect(btn(ficha, 'Desbloquear')).toBeEnabled();
    fireEvent.click(btn(ficha, 'Desbloquear'));
    await screen.findByRole('region', { name: 'Tu préstamo BC-0001' });
    expect(posts(c).map((p) => p.ruta)).toEqual(['/api/vehiculos/P-017/desbloquear']);
    expect(await within(await screen.findByRole('region', { name: 'Ficha de P-017' })).findByText('● EN_USO')).toBeInTheDocument();
    expect(textoAvisos()).not.toContain('BATERIA_INSUFICIENTE');
  });

  it('[US-138] CA4 [E2-R5] u1 reserva P-017 con batería 20 desde la ficha', async () => {
    const c = montar({ ruta: '/vehiculos/P-017', ahora: h('09:10'), vehiculos: [veh('P-017', { estacionId: 'ST-06', bateria: 20 })] });
    const ficha = await abrirFicha('P-017');
    fireEvent.click(btn(ficha, 'Reservar 10 min'));
    const reserva = await screen.findByRole('region', { name: 'Tu reserva' });
    expect(posts(c).map((p) => p.ruta)).toEqual(['/api/vehiculos/P-017/reservar']);
    expect(await within(await screen.findByRole('region', { name: 'Ficha de P-017' })).findByText('● RESERVADO')).toBeInTheDocument();
    expect(within(reserva).getByText('10:00')).toBeInTheDocument();
    expect(textoAvisos()).not.toContain('BATERIA_INSUFICIENTE');
  });

  it('[US-140] CA1 [E2-R6] u1 reserva P-002 desde la ficha y ve la cuenta atrás 10:00', async () => {
    const c = montar({ ruta: '/vehiculos/P-002', ahora: h('09:10'), vehiculos: [veh('P-002', { bateria: 96 })] });
    const ficha = await abrirFicha('P-002');
    fireEvent.click(btn(ficha, 'Reservar 10 min'));
    const reserva = await screen.findByRole('region', { name: 'Tu reserva' });
    expect(posts(c).map((p) => p.ruta)).toEqual(['/api/vehiculos/P-002/reservar']);
    expect(await within(await screen.findByRole('region', { name: 'Ficha de P-002' })).findByText('● RESERVADO')).toBeInTheDocument();
    expect(within(reserva).getByText('10:00')).toBeInTheDocument();
  });

  it('[US-140] CA2 [E2-R6] u1 ve la cuenta atrás 05:00 a las 09:15', async () => {
    montar({ ruta: '/estaciones', ahora: h('09:15'), vehiculos: [veh('P-002')], actual: reservaActual('P-002', h('09:20')) });
    const reserva = await abrirEstaciones('Tu reserva');
    expect(within(reserva).getByText('05:00')).toBeInTheDocument();
    expect(btn(reserva, 'Desbloquear')).toBeEnabled();
  });

  it('[US-140] CA3 [E2-R6] u1 ve la cuenta atrás 00:01 a las 09:19:59', async () => {
    montar({ ruta: '/estaciones', ahora: h('09:19:59'), vehiculos: [veh('P-002')], actual: reservaActual('P-002', h('09:20')) });
    const reserva = await abrirEstaciones('Tu reserva');
    expect(within(reserva).getByText('00:01')).toBeInTheDocument();
    expect(btn(reserva, 'Desbloquear')).toBeEnabled();
  });

  it('[US-140] CA4 [E2-R6] u1 desbloquea P-002 desde el panel de la reserva a las 09:15', async () => {
    const c = montar({
      ruta: '/estaciones',
      ahora: h('09:15'),
      vehiculos: [veh('P-002', { estado: 'RESERVADO', reservadoPor: 'u1' })],
      actual: reservaActual('P-002', h('09:20')),
    });
    const reserva = await abrirEstaciones('Tu reserva');
    fireEvent.click(btn(reserva, 'Desbloquear'));
    await screen.findByRole('region', { name: 'Tu préstamo BC-0001' });
    expect(posts(c).map((p) => `${p.metodo} ${p.ruta}`)).toEqual(['POST /api/vehiculos/P-002/desbloquear']);
    expect(panelReserva()).toBeNull();
  });

  it('[US-140] CA5 [E2-R6] u1 ve caducar la reserva de P-002 al llegar la cuenta atrás a 00:00', async () => {
    const { c, ficha } = await reservaQueCaduca();
    const antes = c.peticiones.length;
    await avanzar(1000);
    expect(c.peticiones.length).toBe(antes);
    expect(panelReserva()).toBeNull();
    expect(btn(ficha, 'Reservar 10 min')).toBeEnabled();
    expect(textoAvisos()).toContain(AVISO_CADUCADA);
    expect(within(ficha).getByText('● RESERVADO')).toBeInTheDocument();
  });

  it('[US-140] CA6 [E2-R6] u1 ve caducar la reserva de P-002 tras el mantenimiento de las 09:21', async () => {
    const { ficha } = await reservaQueCaduca();
    await avanzar(1000);
    const res = await fetch('/api/mantenimiento/ejecutar', { method: 'POST', headers: { 'X-Usuario': 'u1' } });
    expect(res.status).toBe(200);
    await avanzar(60000);
    expect(await within(ficha).findByText('● DISPONIBLE')).toBeInTheDocument();
    expect(panelReserva()).toBeNull();
    expect(btn(ficha, 'Reservar 10 min')).toBeInTheDocument();
    expect(textoAvisos()).toContain(AVISO_CADUCADA);
  });

  it('[US-140] CA7 [E2-R6] u1 ve la pantalla sin reserva tras el mantenimiento de las 09:21', async () => {
    const { ficha } = await reservaQueCaduca();
    await avanzar(1000);
    await fetch('/api/mantenimiento/ejecutar', { method: 'POST', headers: { 'X-Usuario': 'u1' } });
    await avanzar(60000);
    expect(await within(ficha).findByText('● DISPONIBLE')).toBeInTheDocument();
    expect(panelReserva()).toBeNull();
    expect(screen.queryByText(/^\d\d:\d\d$/)).toBeNull();
    expect(btn(ficha, 'Reservar 10 min')).toBeInTheDocument();
    expect(textoAvisos()).toContain(AVISO_CADUCADA);
    expect(panelPrestamo()).toBeNull();
  });

  it('[US-141] CA1 [E2-R7] u1 ve el panel Tu préstamo con cronómetro 00:40:00 y Devolver deshabilitado', async () => {
    const { panel } = await prestamoEnEstaciones();
    expect(within(panel).getByRole('heading', { name: 'Tu préstamo BC-0001' })).toBeInTheDocument();
    expect(within(panel).getByText('B-001 · desde Ágora')).toBeInTheDocument();
    expect(within(panel).getByText('00:40:00')).toBeInTheDocument();
    expect(within(panel).getByLabelText('Devolver en')).toBeInTheDocument();
    expect(btn(panel, 'Devolver')).toBeDisabled();
  });

  it('[US-141] CA2 [E2-R7] u2 no ve el panel Tu préstamo de u1', async () => {
    const c = montar({ usuario: 'u2', ruta: '/estaciones', ahora: h('09:50'), vehiculos: [veh('B-001', { estado: 'EN_USO', estacionId: null })], actual: null });
    render(<App />);
    await screen.findByRole('heading', { name: /Estaciones|Ágora/ }).catch(() => null);
    await avanzar(0);
    expect(c.peticiones.some((p) => p.ruta === '/api/prestamos/actual')).toBe(true);
    expect(c.peticiones.filter((p) => p.usuario !== 'u2').length).toBe(0);
    expect(panelPrestamo()).toBeNull();
    expect(screen.queryByText('BC-0001', { exact: false })).toBeNull();
  });

  it('[US-141] CA3 [E2-R7] u1 ve el cronómetro 00:00:00 al empezar el préstamo', async () => {
    const { panel } = await prestamoEnEstaciones({ ahora: h('09:10') });
    expect(within(panel).getByText('00:00:00')).toBeInTheDocument();
  });

  it('[US-141] CA4 [E2-R7] u1 ve el cronómetro 04:00:01 a las 13:10:01 sin cambio de aspecto', async () => {
    const { panel } = await prestamoEnEstaciones({ ahora: h('13:10:01') });
    expect(within(panel).getByText('04:00:01')).toBeInTheDocument();
    expect(panelPrestamo()).not.toBeNull();
    expect(avisos()).toEqual([]);
    expect(panel.textContent ?? '').not.toMatch(/exce|límite|4 h|penaliz|tarde/i);
  });

  it('[US-141] CA5 [E2-R7] u1 ve el cronómetro 04:20:00 a las 13:30 sin cambio de aspecto', async () => {
    const { panel } = await prestamoEnEstaciones({ ahora: h('13:30') });
    expect(within(panel).getByText('04:20:00')).toBeInTheDocument();
    expect(avisos()).toEqual([]);
    expect(panel.textContent ?? '').not.toMatch(/exce|límite|4 h|penaliz|tarde/i);
  });

  it('[US-142] CA1 [E2-R7] u1 no puede pulsar Devolver sin estación elegida y no se envía nada', async () => {
    const { c, panel } = await prestamoEnEstaciones();
    expect(btn(panel, 'Devolver')).toBeDisabled();
    fireEvent.click(btn(panel, 'Devolver'));
    await avanzar(0);
    expect(posts(c).length).toBe(0);
    expect(panelPrestamo()).not.toBeNull();
    expect(textoAvisos()).not.toContain('PARAMETRO_INVALIDO');
  });

  it('[US-142] CA2 [E2-R7] u1 elige ETSA en el selector y Devolver se habilita', async () => {
    const { panel } = await prestamoEnEstaciones();
    const selector = within(panel).getByLabelText('Devolver en') as HTMLSelectElement;
    expect(selector.value).toBe('');
    fireEvent.change(selector, { target: { value: 'ST-05' } });
    expect(selector.value).toBe('ST-05');
    expect(btn(panel, 'Devolver')).toBeEnabled();
    expect(panelPrestamo()).not.toBeNull();
  });

  it('[US-142] CA3 [E2-R8] u1 ve en el selector las 8 estaciones activas incluida la llena ST-07', async () => {
    const { panel } = await prestamoEnEstaciones();
    const selector = within(panel).getByLabelText('Devolver en') as HTMLSelectElement;
    const opciones = within(selector).getAllByRole('option') as HTMLOptionElement[];
    const conValor = opciones.filter((o) => o.value !== '');
    expect(conValor.map((o) => `${o.value}=${o.textContent}`).sort()).toEqual(
      [
        'ST-01=Ágora',
        'ST-02=Biblioteca General',
        'ST-03=ETSINF',
        'ST-04=ETSID',
        'ST-05=ETSA',
        'ST-06=Área Deportiva',
        'ST-07=CPI',
        'ST-08=Acceso Camino de Vera',
      ].sort(),
    );
    expect(selector.value).toBe('');
  });

  it('[US-142] CA4 [E2-R8] u1 no ve ST-09 Cubos inactiva en el selector', async () => {
    const { c, panel } = await prestamoEnEstaciones();
    const selector = within(panel).getByLabelText('Devolver en') as HTMLSelectElement;
    const opciones = within(selector).getAllByRole('option') as HTMLOptionElement[];
    expect(opciones.map((o) => o.value)).not.toContain('ST-09');
    expect(opciones.map((o) => o.textContent)).not.toContain('Cubos');
    expect(opciones.length).toBe(9);
    expect(posts(c).length).toBe(0);
    expect(panelPrestamo()).not.toBeNull();
  });

  it('[US-142] CA5 [E2-R9] u1 ve el aviso ESTACION_LLENA al devolver en ST-07 con 12 de 12', async () => {
    const { c, panel } = await prestamoEnEstaciones({
      post: { devolver: () => [409, { code: 'ESTACION_LLENA', message: 'La estación no tiene docks libres.' }] },
    });
    fireEvent.change(within(panel).getByLabelText('Devolver en'), { target: { value: 'ST-07' } });
    expect(btn(panel, 'Devolver')).toBeEnabled();
    fireEvent.click(btn(panel, 'Devolver'));
    await screen.findByText('La estación no tiene docks libres. (ESTACION_LLENA)', { exact: false });
    expect(posts(c).map((p) => `${p.metodo} ${p.ruta}`)).toEqual(['POST /api/prestamos/pr-1/devolver']);
    expect(posts(c)[0].cuerpo).toEqual({ estacionId: 'ST-07' });
    expect(textoAvisos()).toContain('La estación no tiene docks libres. (ESTACION_LLENA)');
    expect(panelPrestamo()).not.toBeNull();
  });

  it('[US-142] CA6 [E2-R9] u1 devuelve en ST-07 con 11 de 12 desde la pantalla', async () => {
    const { c, panel } = await prestamoEnEstaciones({
      estaciones: OCHO.map((e) => (e.id === 'ST-07' ? { ...e, docksLibres: 1, semaforo: 'NORMAL' as const } : e)),
    });
    fireEvent.change(within(panel).getByLabelText('Devolver en'), { target: { value: 'ST-07' } });
    fireEvent.click(btn(panel, 'Devolver'));
    await screen.findByRole('status');
    expect(posts(c).map((p) => `${p.metodo} ${p.ruta}`)).toEqual(['POST /api/prestamos/pr-1/devolver']);
    expect(posts(c)[0].cuerpo).toEqual({ estacionId: 'ST-07' });
    expect(panelPrestamo()).toBeNull();
    expect(textoAvisos()).not.toContain('ESTACION_LLENA');
  });

  it('[US-142] CA7 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50 y ve el resumen de 40 minutos', async () => {
    const { c, panel } = await prestamoEnEstaciones({ minutos: 40 });
    fireEvent.change(within(panel).getByLabelText('Devolver en'), { target: { value: 'ST-05' } });
    fireEvent.click(btn(panel, 'Devolver'));
    await screen.findByRole('status');
    expect(posts(c)[0].cuerpo).toEqual({ estacionId: 'ST-05' });
    expect(panelPrestamo()).toBeNull();
    expect(textoAvisos()).toContain('40 minutos');
    expect(textoAvisos()).toContain('ETSA');
  });

  it('[US-142] CA8 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50:01 y ve el resumen de 41 minutos', async () => {
    const { panel } = await prestamoEnEstaciones({ ahora: h('09:50:01'), minutos: 41 });
    fireEvent.change(within(panel).getByLabelText('Devolver en'), { target: { value: 'ST-05' } });
    fireEvent.click(btn(panel, 'Devolver'));
    await screen.findByRole('status');
    expect(panelPrestamo()).toBeNull();
    expect(textoAvisos()).toContain('41 minutos');
    expect(textoAvisos()).toContain('ETSA');
  });
});
