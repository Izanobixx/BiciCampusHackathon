import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../../src/App';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Q = Record<string, string>;
type Respuesta = [number, unknown];

// Datos de ejemplo (semilla E1)
type Est = {
  id: string;
  nombre: string;
  activa: boolean;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: 'VACIA' | 'NORMAL' | 'LLENA';
};

function est(id: string, nombre: string, over: Partial<Est> = {}): Est {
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

// Orden de la API (D-011): Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF
const OCHO: Est[] = [
  est('ST-08', 'Acceso Camino de Vera', { bicisDisponibles: 4, patinetesDisponibles: 2, docksLibres: 9 }),
  est('ST-01', 'Ágora', { bicisDisponibles: 10, patinetesDisponibles: 4, docksLibres: 2 }),
  est('ST-06', 'Área Deportiva'),
  est('ST-02', 'Biblioteca General'),
  est('ST-07', 'CPI'),
  est('ST-05', 'ETSA'),
  est('ST-04', 'ETSID'),
  est('ST-03', 'ETSINF'),
];

type Veh = {
  id: string;
  tipo: 'BICI' | 'PATINETE';
  estado: 'DISPONIBLE' | 'AVERIADO' | 'RESERVADO' | 'EN_USO';
  bateria: number | null;
  estacionId: string | null;
  estacionNombre: string | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

function veh(id: string, over: Partial<Veh> = {}): Veh {
  const esBici = id.startsWith('B-');
  return {
    id,
    tipo: esBici ? 'BICI' : 'PATINETE',
    estado: 'DISPONIBLE',
    bateria: esBici ? null : 80,
    estacionId: 'ST-01',
    estacionNombre: 'Ágora',
    reservable: true,
    bateriaBaja: false,
    ...over,
  };
}

function ids(prefijo: string, desde: number, hasta: number): string[] {
  const r: string[] = [];
  for (let i = desde; i <= hasta; i++) r.push(`${prefijo}-${String(i).padStart(3, '0')}`);
  return r;
}

const VEH_ST01: Veh[] = [...ids('B', 1, 10), ...ids('P', 1, 4)].map((id) => veh(id));
const OCHENTA: Veh[] = [...ids('B', 1, 60), ...ids('P', 1, 20)].map((id) =>
  veh(id, id === 'B-060' ? { estado: 'AVERIADO', reservable: false } : {}),
);

// Simula fetch: el handler responde según ruta y filtros. Guarda las URLs pedidas.
function stub(handler: (ruta: string, q: Q) => Respuesta) {
  const llamadas: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (entrada: unknown) => {
      const texto = typeof entrada === 'string' ? entrada : String((entrada as { url?: string }).url ?? entrada);
      llamadas.push(texto);
      const u = new URL(texto, 'http://localhost');
      const q: Q = {};
      u.searchParams.forEach((v, k) => {
        q[k] = v;
      });
      const [status, body] = handler(u.pathname, q);
      return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    }),
  );
  return llamadas;
}

function abrir(ruta: string) {
  history.pushState({}, '', ruta);
  render(<App />);
}

function vehiculosPedidos(llamadas: string[]): Q[] {
  return llamadas
    .map((l) => new URL(l, 'http://localhost'))
    .filter((u) => u.pathname === '/api/vehiculos')
    .map((u) => {
      const q: Q = {};
      u.searchParams.forEach((v, k) => {
        q[k] = v;
      });
      return q;
    });
}

function listado(estaciones: Est[]) {
  return (ruta: string): Respuesta | null =>
    ruta === '/api/estaciones' ? [200, { total: estaciones.length, estaciones }] : null;
}

const NOENC: Respuesta = [404, { code: 'NO_ENCONTRADO', message: 'No existe' }];
const AVISO_NOENC = 'Esa estación no existe o está cerrada. Elige otra del listado.';

async function fila(nombre: string) {
  return within(await screen.findByRole('list', { name: 'Estaciones' })).findByRole('listitem', { name: nombre });
}

function textosDeLista(lista: HTMLElement): string[] {
  return within(lista)
    .getAllByRole('listitem')
    .map((li) => (li.textContent ?? '').match(/[BP]-\d{3}/)?.[0] ?? '?');
}

// Buscador
async function abrirBuscador(handler: (q: Q) => Respuesta) {
  const llamadas = stub((ruta, q) => {
    if (ruta === '/api/estaciones') return [200, { total: 8, estaciones: OCHO }];
    if (ruta === '/api/vehiculos') return handler(q);
    return NOENC;
  });
  abrir('/vehiculos');
  await screen.findByRole('option', { name: 'CPI' });
  await waitFor(() => expect(vehiculosPedidos(llamadas).length).toBeGreaterThan(0));
  return llamadas;
}

const TODOS: Respuesta = [200, { total: 80, vehiculos: OCHENTA }];

function elegirTipo(valor: string) {
  fireEvent.change(screen.getByLabelText('Tipo'), { target: { value: valor } });
}
function elegirEstacion(valor: string) {
  fireEvent.change(screen.getByLabelText('Estación'), { target: { value: valor } });
}
function escribirBateria(valor: string) {
  fireEvent.change(screen.getByLabelText('Batería ≥'), { target: { value: valor } });
}

describe('e1-web', () => {
  it('[US-13] CA1 [E1-R1] u1 ve 8 estaciones en el listado y ST-09 no aparece', async () => {
    stub((ruta) => listado(OCHO)(ruta) ?? NOENC);
    abrir('/estaciones');
    const lista = await screen.findByRole('list', { name: 'Estaciones' });
    await within(lista).findAllByRole('listitem');
    expect(within(lista).getAllByRole('listitem')).toHaveLength(8);
    expect(within(lista).queryByText('Cubos (en obras)')).toBeNull();
  });

  it('[US-13] CA2 [E1-R1] u1 ve la fila de ST-01 con 10 bicis y 4 patinetes', async () => {
    stub((ruta) => listado(OCHO)(ruta) ?? NOENC);
    abrir('/estaciones');
    const f = await fila('Ágora');
    expect(within(f).getByLabelText('10 bicis')).toBeInTheDocument();
    expect(within(f).getByLabelText('4 patinetes')).toBeInTheDocument();
  });

  it('[US-14] CA1 [E1-R1] u1 ve el detalle de ST-01 con 14 vehículos', async () => {
    const agora = OCHO[1];
    stub((ruta) => {
      if (ruta === '/api/estaciones/ST-01') return [200, { ...agora, vehiculos: VEH_ST01 }];
      return listado(OCHO)(ruta) ?? NOENC;
    });
    abrir('/estaciones');
    const f = await fila('Ágora');
    fireEvent.click(within(f).getByRole('button', { name: 'Ver Ágora' }));
    const lista = await screen.findByRole('list', { name: 'Vehículos aquí' });
    expect(location.pathname).toBe('/estaciones/ST-01');
    expect(within(lista).getAllByRole('listitem')).toHaveLength(14);
    expect(textosDeLista(lista)).toEqual([...ids('B', 1, 10), ...ids('P', 1, 4)]);
  });

  it('[US-14] CA2 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-09 inactiva', async () => {
    stub(() => NOENC);
    abrir('/estaciones/ST-09');
    await screen.findByText(AVISO_NOENC);
    expect(screen.getByRole('status')).toHaveTextContent(AVISO_NOENC);
    expect(screen.queryByRole('list', { name: 'Vehículos aquí' })).toBeNull();
  });

  it('[US-14] CA3 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-99 inexistente', async () => {
    stub(() => NOENC);
    abrir('/estaciones/ST-99');
    await screen.findByText(AVISO_NOENC);
    expect(screen.getByRole('status')).toHaveTextContent(AVISO_NOENC);
    expect(screen.queryByRole('list', { name: 'Vehículos aquí' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Ver estaciones' })).toBeInTheDocument();
  });

  it('[US-13] CA3 [E1-R2] u1 ve la fila de ST-01 con 2 docks libres', async () => {
    stub((ruta) => listado(OCHO)(ruta) ?? NOENC);
    abrir('/estaciones');
    const f = await fila('Ágora');
    expect(within(f).getByText('Docks libres 2')).toBeInTheDocument();
  });

  it('[US-14] CA4 [E1-R2] u1 ve el detalle de ST-08 con 9 docks libres', async () => {
    const vehs = [...ids('B', 56, 60), 'P-019', 'P-020'].map((id) =>
      veh(id, { estacionId: 'ST-08', ...(id === 'B-060' ? { estado: 'AVERIADO' as const, reservable: false } : {}) }),
    );
    stub((ruta) => {
      if (ruta === '/api/estaciones/ST-08') return [200, { ...OCHO[0], vehiculos: vehs }];
      return listado(OCHO)(ruta) ?? NOENC;
    });
    abrir('/estaciones');
    const f = await fila('Acceso Camino de Vera');
    fireEvent.click(within(f).getByRole('button', { name: 'Ver Acceso Camino de Vera' }));
    await screen.findByRole('heading', { level: 1, name: 'Acceso Camino de Vera' });
    expect(screen.getByText('Docks libres 9')).toBeInTheDocument();
  });

  it('[US-14] CA5 [E1-R3] u1 ve el detalle de ST-08 sin contar B-060 AVERIADO', async () => {
    const vehs = [...ids('B', 56, 60), 'P-019', 'P-020'].map((id) =>
      veh(id, { estacionId: 'ST-08', ...(id === 'B-060' ? { estado: 'AVERIADO' as const, reservable: false } : {}) }),
    );
    stub((ruta) => {
      if (ruta === '/api/estaciones/ST-08') return [200, { ...OCHO[0], vehiculos: vehs }];
      return listado(OCHO)(ruta) ?? NOENC;
    });
    abrir('/estaciones');
    const f = await fila('Acceso Camino de Vera');
    fireEvent.click(within(f).getByRole('button', { name: 'Ver Acceso Camino de Vera' }));
    await screen.findByRole('heading', { level: 1, name: 'Acceso Camino de Vera' });
    expect(screen.getByLabelText('4 bicis')).toBeInTheDocument();
    expect(screen.getByLabelText('2 patinetes')).toBeInTheDocument();
  });

  it('[US-13] CA4 [E1-R4] u1 ve la fila de ST-01 con semáforo NORMAL', async () => {
    stub((ruta) => listado(OCHO)(ruta) ?? NOENC);
    abrir('/estaciones');
    const f = await fila('Ágora');
    expect(within(f).getByText('Normal')).toBeInTheDocument();
  });

  it('[US-13] CA5 [E1-R4] u1 ve la fila de ST-05 con semáforo VACIA y 12 docks libres', async () => {
    const lista = OCHO.map((e) =>
      e.id === 'ST-05' ? { ...e, semaforo: 'VACIA' as const, docksLibres: 12, bicisDisponibles: 0, patinetesDisponibles: 0 } : e,
    );
    stub((ruta) => listado(lista)(ruta) ?? NOENC);
    abrir('/estaciones');
    const f = await fila('ETSA');
    expect(within(f).getByText('Vacía')).toBeInTheDocument();
    expect(within(f).getByText('Docks libres 12')).toBeInTheDocument();
    expect(within(f).getByLabelText('0 bicis')).toBeInTheDocument();
    expect(within(f).getByLabelText('0 patinetes')).toBeInTheDocument();
  });

  it('[US-13] CA6 [E1-R4] u1 ve la fila de ST-01 con semáforo LLENA y 0 docks libres', async () => {
    const lista = OCHO.map((e) => (e.id === 'ST-01' ? { ...e, semaforo: 'LLENA' as const, docksLibres: 0 } : e));
    stub((ruta) => listado(lista)(ruta) ?? NOENC);
    abrir('/estaciones');
    const f = await fila('Ágora');
    expect(within(f).getByText('Llena')).toBeInTheDocument();
    expect(within(f).getByText('Docks libres 0')).toBeInTheDocument();
  });

  it('[US-15] CA1 [E1-R5] u1 ve 80 vehículos sin aplicar filtros', async () => {
    await abrirBuscador(() => TODOS);
    await screen.findByText('80 vehículos');
    const lista = screen.getByRole('list', { name: 'Resultados' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(80);
    const b60 = within(lista).getByRole('listitem', { name: 'B-060' });
    expect(within(b60).getByText('Averiado')).toBeInTheDocument();
  });

  it('[US-15] CA2 [E1-R5] u1 ve 17 patinetes con Tipo Patinete y Batería 20', async () => {
    const p17 = ids('P', 1, 17).map((id) => veh(id));
    const llamadas = await abrirBuscador((q) =>
      q.tipo === 'PATINETE' && q.bateriaMin === '20' ? [200, { total: 17, vehiculos: p17 }] : TODOS,
    );
    elegirTipo('PATINETE');
    escribirBateria('20');
    await screen.findByText('17 vehículos');
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ tipo: 'PATINETE', bateriaMin: '20' });
    const lista = screen.getByRole('list', { name: 'Resultados' });
    expect(textosDeLista(lista)).toEqual(ids('P', 1, 17));
    expect(within(lista).queryByRole('listitem', { name: 'P-018' })).toBeNull();
    expect(within(lista).queryByRole('listitem', { name: 'P-019' })).toBeNull();
    expect(within(lista).queryByRole('listitem', { name: 'P-020' })).toBeNull();
  });

  it('[US-15] CA3 [E1-R5] u1 ve 6 vehículos al elegir la estación ST-07', async () => {
    const seis = [...ids('B', 51, 55), 'P-018'].map((id) => veh(id, { estacionId: 'ST-07', estacionNombre: 'CPI' }));
    const llamadas = await abrirBuscador((q) =>
      q.estacionId === 'ST-07' ? [200, { total: 6, vehiculos: seis }] : TODOS,
    );
    elegirEstacion('ST-07');
    await screen.findByText('6 vehículos');
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ estacionId: 'ST-07' });
    const lista = screen.getByRole('list', { name: 'Resultados' });
    expect(textosDeLista(lista)).toEqual([...ids('B', 51, 55), 'P-018']);
  });

  it('[US-15] CA4 [E1-R5] u1 ve 79 vehículos con Solo disponibles marcado', async () => {
    const disp = OCHENTA.filter((v) => v.id !== 'B-060');
    const llamadas = await abrirBuscador((q) =>
      q.soloDisponibles === 'true' ? [200, { total: 79, vehiculos: disp }] : TODOS,
    );
    fireEvent.click(screen.getByLabelText('Solo disponibles'));
    await screen.findByText('79 vehículos');
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ soloDisponibles: 'true' });
    const lista = screen.getByRole('list', { name: 'Resultados' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(79);
    expect(within(lista).queryByRole('listitem', { name: 'B-060' })).toBeNull();
  });

  it('[US-15] CA5 [E1-R5] u1 no ve resultados con Tipo Bici y Batería 50', async () => {
    const llamadas = await abrirBuscador((q) =>
      q.tipo === 'BICI' && q.bateriaMin === '50' ? [200, { total: 0, vehiculos: [] }] : TODOS,
    );
    elegirTipo('BICI');
    escribirBateria('50');
    await screen.findByText('Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima.');
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ tipo: 'BICI', bateriaMin: '50' });
    const lista = screen.queryByRole('list', { name: 'Resultados' });
    const n = lista ? within(lista).queryAllByRole('listitem').length : 0;
    expect(n).toBe(0);
  });

  it('[US-15] CA6 [E1-R5] u1 ve el error de parámetro con Batería 101', async () => {
    const llamadas = await abrirBuscador((q) =>
      q.bateriaMin === '101' ? [422, { code: 'PARAMETRO_INVALIDO', message: 'bateriaMin' }] : TODOS,
    );
    escribirBateria('101');
    const aviso = 'Algún filtro no es válido. La batería va de 0 a 100.';
    await screen.findByText(aviso);
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ bateriaMin: '101' });
    expect(screen.getByRole('status')).toHaveTextContent(aviso);
    const lista = screen.queryByRole('list', { name: 'Resultados' });
    const n = lista ? within(lista).queryAllByRole('listitem').length : 0;
    expect(n).toBe(0);
  });

  it('[US-14] CA6 [E1-R6] u1 ve P-019 y P-020 con batería baja en el detalle de ST-08', async () => {
    const vehs = [
      veh('B-056', { estacionId: 'ST-08' }),
      veh('P-019', { estacionId: 'ST-08', bateria: 10, bateriaBaja: true, reservable: false }),
      veh('P-020', { estacionId: 'ST-08', bateria: 5, bateriaBaja: true, reservable: false }),
    ];
    stub((ruta) => {
      if (ruta === '/api/estaciones/ST-08') return [200, { ...OCHO[0], vehiculos: vehs }];
      return listado(OCHO)(ruta) ?? NOENC;
    });
    abrir('/estaciones');
    const f = await fila('Acceso Camino de Vera');
    fireEvent.click(within(f).getByRole('button', { name: 'Ver Acceso Camino de Vera' }));
    const lista = await screen.findByRole('list', { name: 'Vehículos aquí' });
    for (const id of ['P-019', 'P-020']) {
      const li = within(lista).getByRole('listitem', { name: id });
      expect(within(li).getByText('Batería baja')).toBeInTheDocument();
      expect(within(li).getByText('No reservable')).toBeInTheDocument();
    }
  });

  it('[US-15] CA7 [E1-R6] u1 ve P-018 con batería baja y no reservable', async () => {
    const p18 = veh('P-018', { estacionId: 'ST-07', estacionNombre: 'CPI', bateria: 19, bateriaBaja: true, reservable: false });
    const llamadas = await abrirBuscador((q) =>
      q.tipo === 'PATINETE' && q.estacionId === 'ST-07' ? [200, { total: 1, vehiculos: [p18] }] : TODOS,
    );
    elegirTipo('PATINETE');
    elegirEstacion('ST-07');
    await screen.findByText('1 vehículos').catch(() => screen.findByText('1 vehículo'));
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ tipo: 'PATINETE', estacionId: 'ST-07' });
    const li = within(screen.getByRole('list', { name: 'Resultados' })).getByRole('listitem', { name: 'P-018' });
    expect(within(li).getByText('Batería baja')).toBeInTheDocument();
    expect(within(li).getByText('No reservable')).toBeInTheDocument();
  });

  it('[US-15] CA8 [E1-R6] u1 ve P-017 con batería 20 reservable', async () => {
    const p17 = veh('P-017', { estacionId: 'ST-06', estacionNombre: 'Área Deportiva', bateria: 20 });
    const llamadas = await abrirBuscador((q) =>
      q.tipo === 'PATINETE' && q.estacionId === 'ST-06' ? [200, { total: 1, vehiculos: [p17] }] : TODOS,
    );
    elegirTipo('PATINETE');
    elegirEstacion('ST-06');
    await screen.findByRole('listitem', { name: 'P-017' });
    const pedidas = vehiculosPedidos(llamadas);
    expect(pedidas[pedidas.length - 1]).toEqual({ tipo: 'PATINETE', estacionId: 'ST-06' });
    const li = within(screen.getByRole('list', { name: 'Resultados' })).getByRole('listitem', { name: 'P-017' });
    expect(within(li).getByText('Libre')).toBeInTheDocument();
    expect(within(li).queryByText('Batería baja')).toBeNull();
    expect(within(li).queryByText('No reservable')).toBeNull();
  });

  it('[US-13] CA7 [E1-R7] u1 ve el listado con Acceso Camino de Vera primero', async () => {
    stub((ruta) => listado(OCHO)(ruta) ?? NOENC);
    abrir('/estaciones');
    const lista = await screen.findByRole('list', { name: 'Estaciones' });
    await within(lista).findAllByRole('listitem');
    const nombres = within(lista)
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(nombres).toEqual([
      'Acceso Camino de Vera',
      'Ágora',
      'Área Deportiva',
      'Biblioteca General',
      'CPI',
      'ETSA',
      'ETSID',
      'ETSINF',
    ]);
  });

  it('[US-14] CA7 [E1-R7] u1 ve los vehículos de ST-01 en orden', async () => {
    stub((ruta) => {
      if (ruta === '/api/estaciones/ST-01') return [200, { ...OCHO[1], vehiculos: VEH_ST01 }];
      return listado(OCHO)(ruta) ?? NOENC;
    });
    abrir('/estaciones');
    const f = await fila('Ágora');
    fireEvent.click(within(f).getByRole('button', { name: 'Ver Ágora' }));
    const lista = await screen.findByRole('list', { name: 'Vehículos aquí' });
    expect(textosDeLista(lista)).toEqual([...ids('B', 1, 10), ...ids('P', 1, 4)]);
  });
});
