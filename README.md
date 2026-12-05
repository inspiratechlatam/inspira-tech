# Inspira Tech: web

Landing y formulario de inscripción de Inspira Tech. Vite, React, TypeScript, Tailwind y shadcn/ui.

## Trabajar en local

Requiere Node 22 o superior.

```bash
npm install
```

```bash
npm run dev
```

La web queda en `http://localhost:8080`.

## Dónde cambiar las cosas

| Qué | Archivo |
|---|---|
| Precios, fechas, cohorte, edad mínima y botón de inscripción | `src/config/program.ts` |
| Publicaciones de Instagram, videos y testimonios | `src/config/socialProof.ts` |
| Equipo (fotos en `public/team`) | `src/components/Team.tsx` |
| Mixpanel | `src/lib/analytics.ts` |
| Opciones del formulario (países, motivos) | `src/config/enrollmentOptions.ts` |
| Envío del formulario | `src/lib/enrollment.ts` |
| API que guarda las inscripciones | `worker/` |
| Tabla de la base de datos (Neon) | `db/schema.sql` |

`USE_NEW_ENROLLMENT_FORM` en `src/config/program.ts` está en `false`: los botones van al formulario de Airtable.
Ponlo en `true` solo cuando el formulario y el pago estén conectados y probados.

## Publicación (Cloudflare)

La configuración está en `wrangler.jsonc`. En Cloudflare, al conectar este repositorio:

- Comando de compilación: `npm run build`
- Comando de publicación: `npx wrangler deploy`
- Rama de producción: `main`

Las claves secretas se guardan en Cloudflare. No se suben al repositorio.

## Base de datos (Neon)

El proyecto está declarado en `neon.ts`. La web (Cloudflare Workers) usa el driver `@neondatabase/serverless` por HTTP.

1. `neon login` (o una API key guardada con `neon profile`).
2. `neon env pull` crea `.env.local` con las cadenas de conexión (no se sube a git).
3. `npm run db:apply` aplica `db/schema.sql`. Se puede ejecutar más de una vez.
4. En Cloudflare > `inspira-tech` > Settings > Variables and Secrets, crear el secreto `DATABASE_URL` (la conexión con `-pooler`).

Para probar la API en local, usar una rama de pruebas de Neon: poner su `DATABASE_URL` en `.dev.vars`
(ver `.dev.vars.example`), y luego `npm run build` y `npx wrangler dev`. Si no existe `.dev.vars`,
Wrangler lee `.env.local`, que apunta a la rama enlazada. `npm run dev` solo levanta la web, sin la API.
