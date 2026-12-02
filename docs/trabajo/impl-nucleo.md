# impl nucleo
Tasks hechas: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 6.1, 6.2, 6.3, 6.4, 6.5
Ficheros: package.json, vitest.config.ts, apps/api/{package.json,tsconfig.json,vitest.config.ts,src/**,test/unit/extensiones.test.ts}, apps/web/{package.json,tsconfig.json,vite.config.ts,vitest.config.ts,index.html,src/App.tsx,src/main.tsx,test/setup.ts,test/humo.test.tsx}
Parámetros añadidos a negocio.ts: los 23 de nucleo.md, cada uno con su etiqueta
Decisiones aplicadas: D-001, D-003, D-005, D-006, D-009, D-013, D-016, D-050
Supuestos de arnés implementados: nuevaApp() en src/arnes.ts; tablas estaciones y vehiculos (id, activa, estado, bateria); sembrar en src/db/seed.ts
Desviaciones: crearApp(db) recibe la base directamente (design.md); la skill contrato dice crearApp({ db }). No hay @vitejs/plugin-react (el registro no resolvía @babel/core); la web usa esbuild jsx automatic. Sin src/estilo ni capturas (no es change -web).
Fallo ajeno: test/sistema/repo.test.mjs "cada valor de negocio.ts lleva su etiqueta" falla porque falta docs/epicas/contrato.json (se genera con node scripts/epicas.mjs; yo no puedo escribir en docs/epicas).
vitest (change): Tests  5 passed (5)
npm test: ℹ fail 1 (solo el test de contrato.json ausente)
