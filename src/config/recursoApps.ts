/**
 * Recurso 2: "Las 5 apps que pagas y puedes armar tú" (un prompt maestro por app y el repo de partida).
 */
import { LEGACY_FORM_URL, program } from "./program";
import type { Block, Recurso } from "./recursos";

const RESERVAR = { label: "Reservar mi cupo", href: LEGACY_FORM_URL };
const prompt = (title: string, text: string): Block => ({ t: "prompt", title, text });
const repo = (href: string): Block => ({ t: "link", label: "Ver el repo en GitHub", href });
const semanas = program.sessions;

const content: Block[] = [
  {
    t: "callout",
    tone: "tip",
    text: "**La idea:** no copies la app entera, copia lo que sí usas. Pagas una suscripción por 30 funciones y usas 3. Cada prompt te hace construir solo esas 3, partiendo de un repo open source que ya resolvió lo difícil.",
  },

  { t: "h2", text: "Con qué herramienta lo hago" },
  {
    t: "list",
    cards: true,
    items: [
      "**Claude o ChatGPT (chat).** Te sirven para entender el repo, planear y resolver errores. Pega el README del repo en el chat para que lo lea.",
      "**Claude Code o Cursor.** Pueden leer el repo completo y escribir los archivos por ti. Son lo ideal para construir.",
      "**Los prompts son iguales en todas.** Solo reemplaza lo que está en [corchetes].",
    ],
  },

  { t: "h2", text: "Cómo usarla (4 pasos)" },
  {
    t: "list",
    ordered: true,
    items: [
      "Abre el repo de la app y copia el link.",
      "Copia el prompt maestro y reemplaza todo lo que está en [corchetes] con tus datos.",
      "Pégalo en tu herramienta y ve paso a paso: no pases al siguiente hasta que la prueba funcione.",
      "Cuando tengas la versión mínima, recién ahí agrega mejoras.",
    ],
  },

  { t: "h3", text: "Antes de empezar, ten a mano" },
  {
    t: "list",
    items: [
      "Una carpeta vacía para el proyecto: [nombre-de-tu-proyecto].",
      "Tus cuentas gratis de: [GitHub], [Vercel o Cloudflare], [Supabase].",
      "Un archivo `.env` donde guardar tus claves. Nunca las pegues en el chat ni las subas a GitHub.",
    ],
  },

  // ======================= 1. MANYCHAT =======================
  { t: "project", n: 1, title: "Tu propio ManyChat", solves: "comentan una palabra en tu reel y reciben tu link por DM, solos." },
  repo("https://github.com/diwenne/openreply"),
  prompt(
    "Prompt maestro: tu propio ManyChat",
    `Actúa como un desarrollador senior que me guía paso a paso. Quiero armar mi propia versión de ManyChat para Instagram.

REPO BASE: https://github.com/diwenne/openreply
Primero lee su README y su estructura de carpetas. Antes de escribir código, explícame con palabras simples qué hace cada parte y qué piezas voy a reutilizar.

MI VERSIÓN MÍNIMA (solo esto, nada más):
1. Detectar una palabra clave en los comentarios de un reel. Mi palabra clave: [LINK].
2. Enviar un DM automático a quien comentó, con mi link: [https://tusitio.com/guia].
3. Un panel simple que muestre cada envío: usuario, palabra, estado y hora.

MI CONTEXTO:
- Mi cuenta de Instagram: [@tu_usuario] ([personal / creator / business]).
- Mi stack: [ej. Next.js + Supabase + Vercel].
- Mi nivel: [principiante / intermedio / avanzado].
- El mensaje del DM debe sonar así: [tu tono, ej. cercano y breve].

ENTRÉGAME, EN ESTE ORDEN:
(a) Un mapa de las piezas (qué se conecta con qué) en una lista simple.
(b) Las variables de entorno que necesito, indicando cuáles son secretas.
(c) Qué permisos de la API de Instagram/Meta necesito, cómo se solicitan y qué límites tiene. Si no estás seguro de un detalle, dímelo en vez de inventarlo.
(d) Un plan de 6 a 8 pasos. Cada paso con: qué voy a hacer, el código o comando, y una PRUEBA concreta para saber que funcionó.

REGLAS:
- No avances al siguiente paso hasta que yo escriba "listo".
- Si algo falla, pídeme el mensaje de error exacto y ayúdame a resolverlo.
- No me hagas poner claves dentro del código.`,
  ),

  // ======================= 2. WISPR FLOW =======================
  { t: "project", n: 2, title: "Tu propio Wispr Flow", solves: "hablas y la IA lo convierte en texto donde esté tu cursor." },
  repo("https://github.com/OpenWhispr/openwhispr"),
  prompt(
    "Prompt maestro: tu propio Wispr Flow",
    `Actúa como un desarrollador senior que me guía paso a paso. Quiero mi propia versión de Wispr Flow: hablo y la IA lo convierte en texto donde esté mi cursor.

REPO BASE: https://github.com/OpenWhispr/openwhispr
Primero lee su README y cómo está organizado. Antes de modificar nada, explícame cómo funciona de principio a fin (de la voz al texto) y qué partes puedo reutilizar.

MI VERSIÓN MÍNIMA (solo esto):
1. Un atajo de teclado para empezar y parar de dictar. Mi atajo: [ej. Fn / Ctrl+Shift+Space].
2. Pasar mi voz a texto con IA y limpiar muletillas y puntuación.
3. Escribir el resultado en la aplicación donde tengo el cursor.

MI CONTEXTO:
- Mi sistema operativo: [Mac / Windows / Linux].
- Idioma principal: [español] y a veces [inglés].
- Quiero que el modelo de voz sea: [local y gratis / por API]. Si dudo, compárame las dos opciones en costo, velocidad y privacidad.
- Lo uso sobre todo para: [correos / notas / código / mensajes].

ENTRÉGAME, EN ESTE ORDEN:
(a) Un mapa de las piezas.
(b) Cómo instalarlo y correrlo en mi computadora, con los comandos exactos para mi sistema.
(c) Qué permisos del sistema necesita (micrófono, accesibilidad, etc.).
(d) Un plan de 6 a 8 pasos con una PRUEBA por paso (ej. "dicta una frase y confirma que aparece en el bloc de notas").

REGLAS:
- No avances hasta que yo escriba "listo".
- Si algo falla, pídeme el error exacto.
- Si una instrucción puede variar según mi sistema operativo o versión, avísame.`,
  ),

  // ======================= 3. LOOM =======================
  { t: "project", n: 3, title: "Tu propio Loom", solves: "grabas tu pantalla y tu cámara y compartes el video con un link." },
  repo("https://github.com/CapSoftware/Cap"),
  prompt(
    "Prompt maestro: tu propio Loom",
    `Actúa como un desarrollador senior que me guía paso a paso. Quiero mi propia versión de Loom: grabar mi pantalla y mi cámara y compartir el video con un link.

REPO BASE: https://github.com/CapSoftware/Cap
Primero lee su README y su arquitectura. Antes de tocar nada, explícame qué hace cada parte (grabación, subida, página para ver el video) y cuáles necesito.

MI VERSIÓN MÍNIMA (solo esto):
1. Grabar mi pantalla y mi cámara.
2. Al terminar, subir el video a mi propio almacenamiento y darme un link.
3. Una página simple para ver el video desde ese link.

MI CONTEXTO:
- Mi sistema operativo: [Mac / Windows].
- Dónde quiero guardar los videos: [Cloudflare R2 / Supabase Storage / otro].
- Duración típica de mis videos: [ej. 2 a 5 minutos].
- Quién los ve: [yo y mi equipo / mis clientes / público].

ENTRÉGAME, EN ESTE ORDEN:
(a) Un mapa de las piezas.
(b) Qué necesito instalar y las variables de entorno (indicando cuáles son secretas).
(c) Cuánto costaría el almacenamiento y el ancho de banda con mi uso. Si no tienes el dato exacto, dime cómo calcularlo.
(d) Un plan de 6 a 8 pasos con una PRUEBA por paso (ej. "graba 10 segundos y abre el link en otro navegador").

REGLAS:
- No avances hasta que yo escriba "listo".
- Si algo falla, pídeme el error exacto.
- No pongas claves en el código: van en el archivo .env.`,
  ),

  // ======================= 4. CALENDLY =======================
  { t: "project", n: 4, title: "Tu propio Calendly", solves: "compartes un link y la gente agenda contigo." },
  repo("https://github.com/calcom/cal.diy"),
  prompt(
    "Prompt maestro: tu propio Calendly",
    `Actúa como un desarrollador senior que me guía paso a paso. Quiero mi propia versión de Calendly: comparto un link y la gente agenda conmigo.

REPO BASE: https://github.com/calcom/cal.diy
Primero lee su README, su licencia y cómo se despliega. Antes de modificar nada, explícame qué partes del proyecto necesito y cuáles puedo ignorar para una versión de uso personal.

MI VERSIÓN MÍNIMA (solo esto):
1. Definir mis horarios disponibles. Mis horarios: [ej. lunes a viernes, 9:00 a 13:00].
2. Una página pública para que reserven. Tipo de reunión: [ej. llamada de 30 min por Google Meet].
3. Sincronizar con mi Google Calendar para que no se crucen los horarios.

MI CONTEXTO:
- Mi zona horaria: [ej. Lima, GMT-5].
- Dónde lo quiero alojar: [Vercel / Railway / otro].
- Mi dominio o subdominio: [reuniones.tusitio.com] o [ninguno por ahora].
- Mi stack: [ej. Next.js + Postgres].

ENTRÉGAME, EN ESTE ORDEN:
(a) Un mapa de las piezas.
(b) Las variables de entorno (indicando cuáles son secretas).
(c) Cómo conectar Google Calendar paso a paso (credenciales, permisos, pantalla de consentimiento). Si un menú de Google puede haber cambiado, avísame.
(d) Un plan de 6 a 8 pasos con una PRUEBA por paso (ej. "reserva una cita de prueba y confirma que aparece en mi calendario").

REGLAS:
- No avances hasta que yo escriba "listo".
- Si algo falla, pídeme el error exacto.
- Dime si algo de la licencia limita el uso comercial.`,
  ),

  // ======================= 5. SEGUNDO CEREBRO =======================
  {
    t: "project",
    n: 5,
    title: "Tu segundo cerebro",
    solves: "guardas tus notas, ideas y links en Obsidian, y una IA los lee para responderte con lo que ya guardaste.",
  },
  { t: "link", label: "Ir a Obsidian", href: "https://obsidian.md" },
  { t: "p", text: "Aquí no hay repo de GitHub: la base es **Obsidian** más una IA que trabaje dentro de tu carpeta (como Claude Code)." },
  prompt(
    "Prompt maestro: tu segundo cerebro",
    `Actúa como un asistente que me guía paso a paso. Quiero armar mi segundo cerebro: mis notas, ideas y links en Obsidian, y una IA que lea esas notas para responderme con lo que yo ya guardé.

HERRAMIENTAS:
- Obsidian (guarda las notas como archivos Markdown en mi computadora): https://obsidian.md
- Una IA que pueda trabajar dentro de esa carpeta: [Claude Code / Cursor / otra].

MI VERSIÓN MÍNIMA (solo esto):
1. Una estructura de carpetas para mi vault. Mis categorías: [ej. Ideas, Links, Reuniones, Proyectos].
2. Una plantilla de nota para cada categoría.
3. Un archivo de instrucciones (CLAUDE.md) que le explique a la IA cómo está organizado mi vault y cómo quiero que me responda.
4. Una prueba con 3 preguntas reales sobre mis notas.

MI CONTEXTO:
- Mis temas principales: [ej. IA, startups, carrera, finanzas personales].
- Dónde guardo hoy mis notas: [Notion / Apple Notes / Google Docs / papel].
- Cómo quiero que me responda: [ej. corto y con la lista de notas de donde sacó la info].
- Mi sistema operativo: [Mac / Windows].

ENTRÉGAME, EN ESTE ORDEN:
(a) La estructura de carpetas y las plantillas, listas para copiar.
(b) El contenido del archivo de instrucciones.
(c) Cómo abrir la IA dentro de la carpeta de mi vault. Si el comando depende de la herramienta, dime cuál usar para [Claude Code / Cursor].
(d) 3 preguntas de prueba, por ejemplo "¿Qué ideas guardé sobre [tu tema]?".

REGLAS:
- Muéstrame cada paso antes de crear archivos.
- No borres ni muevas nada sin preguntarme.
- Cuando respondas, dime de qué nota sacaste cada dato.`,
  ),

  // ======================= CIERRE =======================
  { t: "h2", text: "Antes de construir (3 reglas)" },
  {
    t: "list",
    cards: true,
    items: [
      "**Nunca pegues tus claves en el chat** ni las subas a GitHub: van en un archivo `.env`.",
      "**Revisa la licencia del repo** antes de usarlo en algo comercial.",
      "**Versión mínima primero**, mejoras después.",
    ],
  },
  { t: "h2", text: "Reto para ti" },
  {
    t: "p",
    text: "Elige **una** app, la que más pagas o la que menos usas, y arma solo la versión de 3 funciones esta semana. Cuéntanos cómo te fue y etiquétanos.",
  },
  {
    t: "promo",
    title: "¿Quieres aprender a construir esto a fondo?",
    text: `Esta guía te da el punto de partida. Lo que no cabe en una página es construir un proyecto completo de principio a fin: elegir qué construir, conectar todas las piezas y dejarlo listo para mostrarlo en tu portafolio. Eso es lo que hacemos en Inspira Tech: un programa de ${semanas} semanas con clases donde construyes un proyecto digital con IA. La convocatoria está abierta.`,
    cta: RESERVAR,
    full: true,
  },
];

export const appsQuePagas: Recurso = {
  id: "5-apps-que-pagas",
  emoji: "🤖",
  tag: "Apps",
  title: "Las 5 apps que pagas y puedes armar tú",
  subtitle: "Un prompt maestro por app y el repo de donde partir.",
  description:
    "Copia el prompt, pégalo en Claude o ChatGPT (o en Claude Code / Cursor) y arma tu versión de ManyChat, Wispr Flow, Loom, Calendly y tu segundo cerebro.",
  includes: [
    "🤖 5 prompts maestros",
    "📦 Repo de partida",
    "🪜 4 pasos para usarlos",
    "🎯 Reto de la semana",
  ],
  format: "Guía · 5 apps · 5 prompts",
  content,
};
