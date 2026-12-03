import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../../src/App';

// ---------------------------------------------------------------------------
// Arnés: fetch con estado (design.md, "Arnés de test"). Copia el rol de la API:
// /api/panel solo con u5 e /api/incidencias solo con u4 (409 ROL_NO_AUTORIZADO).
// ---------------------------------------------------------------------------

type Peticion = { metodo: string; ruta: string; usuario: string | null; cuerpo: any };

type Inc = {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: string;
  gravedad: 'GRAVE' | 'LEVE';
  descripcion: string;
  estado: string;
  creadaEn: string;
};

const MENSAJE_ROL = 'Tu rol no permite esta operación';

const INC_001: Inc = {
  id: 'INC-001',
  vehiculoId: 'B-060',
  usuarioId: 'u2',
  tipo: 'FRENOS',
  gravedad: 'GRAVE',
  descripcion: 'Freno trasero sin respuesta',
  estado: 'ABIERTA',
  creadaEn: '2026-12-01T08:00:00.000Z',
};
const INC_002: Inc = {
  id: 'INC-002',
  vehiculoId: 'B-004',
  usuarioId: 'u1',
  tipo: 'LUCES',
  gravedad: 'LEVE',
  descripcion: 'Luz trasera no enciende',
  estado: 'ABIERTA',
  creadaEn: '2026-12-01T08:30:00.000Z',
};

type Panel = {
  disponibilidad: number;
  vehiculosDisponibles: number;
  vehiculosOperativos: number;
  viajesHoy: number;
  ingresosHoy: number;
  incidenciasAbiertas: { total: number; grave: number; leve: number };
  top3: { estacionId: string; nombre: string; salidas: number }[];
};

const PANEL_SEMILLA: Panel = {
  disponibilidad: 100,
  vehiculosDisponibles: 79,
  vehiculosOperativos: 79,
  viajesHoy: 0,
  ingresosHoy: 0,
  incidenciasAbiertas: { total: 1, grave: 1, leve: 0 },
  top3: [],
};

type Ctx = { peticiones: Peticion[]; incidencias: Inc[]; panel: Panel };

function json(status: number, cuerpo: unknown) {
  return new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } });
}

function montar(o: { usuario: string; panel?: Panel; incidencias?: Inc[] }): Ctx {
  localStorage.setItem('usuario', o.usuario);
  history.pushState({}, '', '/panel');
  const ctx: Ctx = {
    peticiones: [],
    incidencias: (o.incidencias ?? []).map((i) => ({ ...i })),
    panel: o.panel ?? PANEL_SEMILLA,
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: any, init: any = {}) => {
      const ruta = String(input);
      const metodo = String(init.method ?? 'GET').toUpperCase();
      const usuario = (init.headers ?? {})['X-Usuario'] ?? null;
      const cuerpo = init.body ? JSON.parse(init.body) : undefined;
      ctx.peticiones.push({ metodo, ruta, usuario, cuerpo });
      const rol = { code: 'ROL_NO_AUTORIZADO', message: MENSAJE_ROL };
      if (ruta === '/api/salud') return json(200, { ahora: '2026-12-01T09:10:00+01:00' });
      if (ruta === '/api/estaciones') return json(200, { total: 0, estaciones: [] });
      if (ruta === '/api/prestamos/actual') return json(200, null);
      if (ruta === '/api/panel') return usuario === 'u5' ? json(200, ctx.panel) : json(409, rol);
      if (ruta === '/api/incidencias' && metodo === 'GET') {
        return usuario === 'u4' ? json(200, { incidencias: ctx.incidencias }) : json(409, rol);
      }
      const m = ruta.match(/^\/api\/incidencias\/(INC-\d+)$/);
      if (m && metodo === 'PATCH') {
        const inc = ctx.incidencias.find((i) => i.id === m[1]);
        if (!inc) return json(404, { code: 'NO_ENCONTRADO', message: 'Incidencia no encontrada' });
        inc.estado = cuerpo.estado;
        return json(200, { incidencia: inc });
      }
      if (ruta === '/api/vehiculos/B-001/desbloquear' && metodo === 'POST') {
        ctx.panel = { ...PANEL_SEMILLA, disponibilidad: 98.7, vehiculosDisponibles: 78, viajesHoy: 1 };
        return json(201, { prestamo: { id: 1, codigo: 'BC-0001', vehiculoId: 'B-001' } });
      }
      return json(404, { code: 'NO_ENCONTRADO', message: 'No encontrado' });
    }),
  );
  render(<App />);
  return ctx;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('e4-web', () => {
  it('[US-79] CA1 [E4-PANEL] u5 ve los indicadores del panel con los datos semilla', async () => {
    const ctx = montar({ usuario: 'u5' });
    await screen.findByRole('heading', { name: 'Panel de flota' });

    expect(ctx.peticiones.filter((p) => p.ruta === '/api/panel').map((p) => p.usuario)).toEqual(['u5']);
    expect(within(screen.getByRole('group', { name: 'Disponibilidad' })).getByText('100,0 %')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Viajes hoy' })).getByText('0')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Ingresos' })).getByText('0,00 €')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Incidencias' })).getByText('1 (1 grave)')).toBeInTheDocument();
    const top = screen.getByRole('list', { name: 'Top salidas (7 d)' });
    expect(within(top).queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByText('Todavía no hay salidas en los últimos 7 días')).toBeInTheDocument();
  });

  it('[US-79] CA2 [E4-PANEL] u5 ve 98,7 % y 1 viaje tras desbloquear B-001', async () => {
    // Prepara: u1 desbloquea B-001 contra la API simulada (201) antes de que u5 abra el panel.
    const ctx = montar({ usuario: 'u5' });
    cleanup();
    const res = await fetch('/api/vehiculos/B-001/desbloquear', { method: 'POST', headers: { 'X-Usuario': 'u1' } });
    expect(res.status).toBe(201);
    expect(ctx.panel.viajesHoy).toBe(1);
    render(<App />);

    await screen.findByRole('heading', { name: 'Panel de flota' });
    expect(within(screen.getByRole('group', { name: 'Disponibilidad' })).getByText('98,7 %')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Viajes hoy' })).getByText('1')).toBeInTheDocument();
  });

  it('[US-79] CA3 [E4-R8] u1 no ve el panel ni la cola', async () => {
    montar({ usuario: 'u1' });
    const aviso = await screen.findByRole('status');

    expect(aviso).toHaveTextContent(`${MENSAJE_ROL} (ROL_NO_AUTORIZADO)`);
    expect(screen.queryByRole('heading', { name: 'Panel de flota' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Cola del operario' })).toBeNull();
    expect(screen.queryAllByRole('button', { name: 'Tomar' })).toHaveLength(0);
  });

  it('[US-79] CA4 [E4-R10] u4 ve B-060 GRAVE antes que B-004 LEVE en la cola', async () => {
    const ctx = montar({ usuario: 'u4', incidencias: [INC_001, INC_002] });
    await screen.findByRole('heading', { name: 'Cola del operario' });

    expect(ctx.peticiones.filter((p) => p.ruta === '/api/incidencias').map((p) => p.usuario)).toEqual(['u4']);
    const cola = screen.getByRole('heading', { name: 'Cola del operario' }).closest('section') as HTMLElement;
    const filas = within(cola).getAllByRole('listitem');
    expect(filas).toHaveLength(2);

    const f1 = within(filas[0]);
    expect(f1.getByText('B-060')).toBeInTheDocument();
    expect(f1.getByText('Frenos')).toBeInTheDocument();
    expect(f1.getByText('GRAVE')).toBeInTheDocument();
    expect(f1.getByText('ABIERTA')).toBeInTheDocument();
    expect(f1.getByText(/"Freno trasero sin respuesta"/)).toBeInTheDocument();
    expect(f1.getAllByRole('button', { name: 'Tomar' })).toHaveLength(1);

    const f2 = within(filas[1]);
    expect(f2.getByText('B-004')).toBeInTheDocument();
    expect(f2.getByText('Luces')).toBeInTheDocument();
    expect(f2.getByText('LEVE')).toBeInTheDocument();
    expect(f2.getByText('ABIERTA')).toBeInTheDocument();
    expect(f2.getAllByRole('button', { name: 'Tomar' })).toHaveLength(1);

    expect(screen.queryByRole('heading', { name: 'Panel de flota' })).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('[US-79] CA5 [E4-R9] u4 pulsa Tomar en B-060 y pasa a EN_REPARACION', async () => {
    const ctx = montar({ usuario: 'u4', incidencias: [INC_001, INC_002] });
    await screen.findByText('B-060');

    const filaB060 = within(screen.getByText('B-060').closest('li') as HTMLElement);
    fireEvent.click(filaB060.getByRole('button', { name: 'Tomar' }));

    await waitFor(() => {
      const fila = within(screen.getByText('B-060').closest('li') as HTMLElement);
      expect(fila.getByText('EN_REPARACION')).toBeInTheDocument();
    });
    const patch = ctx.peticiones.filter((p) => p.metodo === 'PATCH');
    expect(patch.map((p) => p.ruta)).toEqual(['/api/incidencias/INC-001']);
    expect(patch[0].cuerpo).toEqual({ estado: 'EN_REPARACION' });
    expect(patch[0].usuario).toBe('u4');

    const b060 = within(screen.getByText('B-060').closest('li') as HTMLElement);
    expect(b060.queryAllByRole('button', { name: 'Tomar' })).toHaveLength(0);
    const b004 = within(screen.getByText('B-004').closest('li') as HTMLElement);
    expect(b004.getByText('ABIERTA')).toBeInTheDocument();
    expect(b004.getAllByRole('button', { name: 'Tomar' })).toHaveLength(1);
  });
});
