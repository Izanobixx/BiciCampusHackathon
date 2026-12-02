---
name: revision-seguridad
description: Checklist de seguridad del revisor de BiciCampus, con el comando que da la evidencia de cada punto. Úsalo en cada revisión de un change.
user-invocable: false
---

# Revisión de seguridad

Cada punto va al apartado SEGURIDAD del QA con su evidencia (el comando y su resultado). Un comando por llamada y los patrones entre comillas simples.

1. Validación zod en cada endpoint nuevo (ALTA): lee cada ruta del diff y ejecuta
       grep -rnE 'safeParse|\.parse\(' apps/api/src/routes
2. SQL parametrizado (ALTA). El resultado debe salir vacío:
       grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src
3. Titular y rol comprobados donde la épica lo pide (ALTA): los tests de NO_ES_TITULAR y ROL_NO_AUTORIZADO, en verde.
4. Sin eval, new Function ni child_process (ALTA). Vacío:
       grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules
5. Sin IA en el producto (ALTA). Vacío:
       grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules
6. Sin secretos ni ficheros .env (ALTA): git status no muestra ningún .env, y
       grep -rniE 'api[_-]?key|secret|password' apps --exclude-dir=node_modules
7. Errores 500 sin detalles internos (MEDIA, D-006): el manejador de errores no devuelve stack ni el message interno.
8. X-Reloj ignorado en producción (MEDIA):
       grep -rn 'X-Reloj' apps/api/src
   y comprueba que se condiciona a NODE_ENV.
9. Dependencias: npm audit --omit=dev. Si hay high o critical, MEDIA. Cada dependencia nueva del diff necesita una task que la pida; si sobra, BAJA.
10. Límites de entrada (BAJA): express.json con límite de tamaño, y longitudes de texto según la épica (descripción de 5 a 200).

Sobre el propio sistema de agentes:
- El diff no toca .claude/, scripts/ ni test/sistema/. Si lo hace, hallazgo BAJA: hay sistema mezclado en un change de producto.
- node scripts/estado.mjs <change> muestra la spec y los tests INTACTO.

Si una comprobación no se puede ejecutar (por ejemplo, la guardia la bloquea), no la esquives: va a SIN VERIFICAR.

Fuentes: OWASP Top 10 (inyección, control de acceso, configuración) y D-006.
