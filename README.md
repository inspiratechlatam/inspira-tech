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
| Envío del formulario (pendiente de conectar) | `src/lib/enrollment.ts` |

`USE_NEW_ENROLLMENT_FORM` en `src/config/program.ts` está en `false`: los botones van al formulario de Airtable.
Ponlo en `true` solo cuando el formulario y el pago estén conectados y probados.

## Publicación (Cloudflare)

La configuración está en `wrangler.jsonc`. En Cloudflare, al conectar este repositorio:

- Comando de compilación: `npm run build`
- Comando de publicación: `npx wrangler deploy`
- Rama de producción: `main`

Las claves secretas se guardan en Cloudflare. No se suben al repositorio.
