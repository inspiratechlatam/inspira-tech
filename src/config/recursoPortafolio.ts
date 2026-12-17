/**
 * Recurso 1: "5 proyectos que puedes construir con Claude para tu portafolio tech".
 * La fecha de inicio y las semanas salen de src/config/program.ts.
 */
import { firstClassLabel, program } from "./program";
import type { Block, Recurso } from "./recursos";

const RESERVAR = { label: "Reservar mi cupo", href: "/inscripcion" };
const promo = (title: string, text: string, full = false): Block => ({ t: "promo", title, text, cta: RESERVAR, full });
const turno = (text: string): Block => ({ t: "callout", tone: "turno", text });
const evidencia = (text: string): Block => ({ t: "callout", tone: "evidence", text });
const prompt = (title: string, text: string): Block => ({ t: "prompt", title, text });

const inicio = firstClassLabel().toLowerCase();
const semanas = program.sessions;

const content: Block[] = [
  // ======================= INTRO =======================
  { t: "h2", text: "Antes de empezar: la idea que cambia todo" },
  {
    t: "p",
    text: "Un portafolio no se gana con más proyectos. Se gana con **un problema real resuelto de punta a punta** que puedas explicar en 30 segundos.",
  },
  {
    t: "p",
    text: "Hay una diferencia enorme entre pedirle a la IA \"hazme un CRM\" y darle un **prompt bien armado**: pantallas, datos, qué hace la IA y en qué orden se construye. Lo primero te da algo genérico. Lo segundo te da algo que puedes defender en una entrevista.",
  },
  { t: "p", text: "Tres ideas que usarás en todos los proyectos:" },
  {
    t: "list",
    cards: true,
    items: [
      "**Prompt claro antes que código.** Si le pides a la IA que construya algo que tú no definiste, escalas el error, no la solución.",
      "**La IA propone, tú decides.** En cada proyecto hay un momento donde tú confirmas. Es una decisión de diseño que cuenta en tu portafolio.",
      "**Prueba cada paso antes de pasar al siguiente.** Un paso roto se multiplica en los siguientes.",
    ],
  },
  promo(
    "Esta guía es gratis y puedes terminarla por tu cuenta",
    `Si quieres aprender a construir proyectos como estos con IA, de forma ordenada y a fondo, en Inspira Tech tenemos un programa de ${semanas} semanas con clases para hacer un proyecto digital con IA. Convocatoria abierta.`,
  ),

  // ======================= FLUJO =======================
  { t: "h2", text: "Flujo" },
  {
    t: "list",
    ordered: true,
    items: [
      "Elige **un** proyecto, no cinco.",
      "Cambia el ejemplo por **tu** caso real (tu tema, tu ciudad, tu negocio).",
      "Abre tu herramienta de código con IA. Por ejemplo, **Claude Code** o **Cursor**.",
      "Pega el **Prompt 0** (reglas de trabajo) al empezar.",
      "Pega el **Prompt maestro** del proyecto: le da a la IA el cuadro completo y cómo se conectan las piezas.",
      "Pega los prompts de los pasos **de uno en uno**, probando cada uno antes del siguiente.",
      "Cuando algo falle, usa el **Prompt de rescate**.",
      'Al terminar, usa el **Prompt de README**, lánzalo y súbelo a tu portafolio (ver "Después de construirlo").',
    ],
  },

  // ======================= CÓMO SE CONECTAN LAS PIEZAS =======================
  { t: "h2", text: "Cómo se conectan las piezas (lo que se repite en todos los proyectos)" },
  {
    t: "p",
    text: "Cada proyecto es un conjunto de piezas (la app, la base de datos, el correo, la IA…) que **se hablan entre sí con claves**. Si entiendes esto una vez, entiendes los cinco.",
  },
  {
    t: "list",
    cards: true,
    items: [
      "**Hay dos tipos de claves.** Las **públicas** las puede ver el navegador (por ejemplo, la URL de Supabase y su clave pública, llamada \"anon\" o \"publishable\"); son seguras solo si activaste las reglas de seguridad (RLS) en tus tablas. Las **secretas** solo las usa el servidor (la clave de servicio de Supabase, la de Resend, la del LLM, el token del bot de Telegram). Una clave secreta en el navegador o subida a GitHub es una clave perdida: hay que cambiarla.",
      "**Dónde viven las claves.** En tu computadora, en un archivo `.env.local` que NO se sube a GitHub. En producción, en las variables de entorno de Vercel (o en los secretos del Worker, si usas Cloudflare). Tu repositorio solo lleva un `.env.example` con los nombres y sin valores.",
      "**Un servicio a la vez.** Si conectas tres cosas juntas y falla, no sabrás cuál falló. Conecta, prueba con algo mínimo (una fila, un correo, un mensaje) y recién pasa a la siguiente.",
    ],
  },
  { t: "h3", text: "El orden para conectar (siempre el mismo)" },
  {
    t: "list",
    ordered: true,
    items: [
      "Corre el proyecto en tu computadora.",
      "Crea el proyecto en Supabase y conéctalo.",
      "Conecta los demás servicios **uno por uno**, probando cada uno con algo mínimo.",
      "Súbelo a Vercel y copia ahí las variables de entorno.",
      'Vuelve a probar todo en producción. La mayoría de los errores de "en mi computadora sí funciona" son una variable que falta en producción.',
    ],
  },
  prompt(
    'Prompt del "mapa de claves" (pídelo en cualquier proyecto)',
    `Quiero que me prepares el "mapa de claves" de este proyecto.
Dame una tabla con: servicio, para qué lo usamos, nombre de la variable de entorno, si es pública o secreta, y dónde la obtengo.
Genera también el archivo .env.example (sin valores) y explícame cómo cargar las variables en mi computadora y en Vercel.
Si no estás seguro de dónde está algo en el panel actual de una herramienta, dímelo en vez de inventarlo.`,
  ),

  // ======================= PROMPTS BASE =======================
  { t: "h2", text: "3 prompts que sirven para todos los proyectos" },
  prompt(
    "Prompt 0: reglas de trabajo (pégalo primero, siempre)",
    `Vas a ayudarme a construir un proyecto de portafolio paso a paso.
Reglas de trabajo:
1. Trabaja UN paso a la vez. No avances al siguiente hasta que yo diga "listo".
2. Antes de escribir código, dime qué archivos vas a crear o cambiar y qué debo configurar yo (cuentas, claves, variables de entorno).
3. Si falta un dato o hay más de una forma de hacerlo, pregúntame. No asumas.
4. Al terminar cada paso, dame una prueba concreta: qué hacer y qué debería ver.
5. Nunca pongas claves ni datos personales en el código. Usa variables de entorno y un archivo .env.example.
6. Mantén el código simple y comentado. Prefiero entenderlo a que sea sofisticado.
Confirma que entendiste y espera mi primer paso.`,
  ),
  prompt(
    "Prompt de rescate (cuando algo falla)",
    `Algo falló.
Esperaba: [QUÉ ESPERABAS]
Pasó: [QUÉ PASÓ]
Error exacto: [PEGA EL MENSAJE COMPLETO]

Antes de cambiar nada:
1. Explícame con palabras simples la causa más probable.
2. Dime cómo confirmarla.
3. Propón el arreglo más pequeño posible.
No reescribas lo que ya funciona.`,
  ),
  prompt(
    "Prompt de README (al terminar)",
    `Con lo que construimos, escribe el README de mi proyecto con: el problema en una frase, para quién es, cómo funciona (3 a 5 líneas), stack, cómo correrlo en local, una decisión de diseño que tomé y por qué, y qué mejoraría después. Tono claro y directo. No inventes funciones que no existan.`,
  ),
  promo(
    "Aprende a escribir tus propios prompts",
    "Estos prompts son la base. Aprender a escribir tus propios prompts y a decidir qué construir es justo lo que trabajamos en las clases de Inspira Tech.",
  ),

  // ======================= PROYECTO 1 =======================
  { t: "project", n: 1, title: "CRM de postulaciones", solves: "ordenar tu búsqueda de trabajo en un solo lugar." },
  { t: "mockup", kind: "crm", caption: "Así podría verse tu tablero: cada postulación en su columna" },
  {
    t: "specs",
    rows: [
      ["Pantallas", "Login, tablero por estado y una ficha por cada vacante"],
      ["Datos", "Empresa, puesto, link, fecha, estado y notas"],
      ["Automático", "A los 7 días sin respuesta te llega un correo de seguimiento"],
      ["Wow", "Pegas el link de la vacante y la IA llena los campos"],
      ["Stack", "Next.js · Supabase · Resend · Vercel"],
    ],
  },
  { t: "h3", text: "Cómo se conecta (mapa del stack)" },
  {
    t: "diagram",
    text: `Navegador ──> Next.js (en Vercel) ──> Supabase (login + tabla "postulaciones")
                   │
                   └──> API del LLM (lee la página de la vacante)

Vercel Cron (1 vez al día) ──> /api/recordatorios ──> Supabase ──> Resend ──> tu correo`,
  },
  {
    t: "table",
    head: ["Pieza", "Qué hace", "Qué necesita para conectarse", "Clave"],
    rows: [
      ["Next.js", "La app y las rutas de servidor", "Las variables de entorno de los demás", "n/a"],
      ["Supabase", "Login, base de datos y seguridad por usuario", "URL + clave pública (app) y clave de servicio (tarea diaria)", "Pública y secreta"],
      ["Resend", "Envía el correo de seguimiento", "Su clave de API y un remitente (para probar sirve el que te da Resend; para tu propio dominio hay que verificarlo)", "Secreta"],
      ["Vercel", "Publica la app y ejecuta la tarea diaria", "Las variables de entorno copiadas ahí", "n/a"],
      ["API del LLM", "Extrae empresa y puesto desde un link", "Su clave de API", "Secreta"],
    ],
  },
  prompt(
    "Prompt maestro (pégalo después del Prompt 0 y antes de los pasos)",
    `Quiero construir un CRM personal para mis postulaciones de trabajo y dejarlo listo para mostrar en mi portafolio. Te doy el proyecto completo y cómo se conectan las piezas. TODAVÍA NO escribas código: primero confirma que entendiste y dime tus dudas.

OBJETIVO
Ordenar mi búsqueda de trabajo en un solo lugar: tablero por estado, recordatorio automático a los 7 días sin respuesta, e importar una vacante pegando su link.

STACK Y PARA QUÉ SIRVE CADA PIEZA
- Next.js: la app (pantallas y rutas de servidor).
- Supabase: login (Auth), base de datos (Postgres) y seguridad por usuario (RLS).
- Resend: envía los correos de seguimiento.
- Vercel: publica la app y ejecuta la tarea diaria (Cron).
- API de un LLM: lee la página de una vacante y extrae los datos.

CÓMO SE CONECTA (respeta este flujo)
1. El navegador habla con Next.js. Next.js habla con Supabase con la clave pública, y RLS asegura que cada usuario solo vea sus filas.
2. Cada día, Vercel Cron llama a una ruta de Next.js (/api/recordatorios) protegida con un secreto. Esa ruta usa la clave de servicio de Supabase para buscar postulaciones con 7 días o más en "postulado" y sin recordatorio, envía el correo con Resend y marca "recordatorio_enviado".
3. Al pegar un link, una ruta de servidor descarga la página, se la envía al LLM y devuelve los campos al formulario. Yo los reviso antes de guardar.

DATOS
Tabla "postulaciones": id, user_id, empresa, puesto, link, fecha_postulacion, estado (guardada | postulado | entrevista | oferta | rechazada), notas, recordatorio_enviado (boolean), creado_en. RLS: cada usuario solo ve y edita sus filas.

CLAVES Y VARIABLES DE ENTORNO
Públicas: URL de Supabase y clave pública. Secretas (solo servidor): clave de servicio de Supabase, clave de Resend, clave del LLM y el secreto del cron. Dame una tabla con el nombre de cada variable, de dónde sale y si es pública o secreta, y genera el .env.example sin valores.

PLAN (un paso a la vez; no avances sin mi "listo")
1) Tabla y login  2) Tablero  3) Correos  4) Importar link
En cada paso dime: qué archivos creas, qué debo configurar yo y una prueba concreta.

LO QUE QUIERO QUE VIGILES
- Nunca exponer claves secretas en el navegador ni en el código.
- Antes de cada conexión (Supabase, Resend, Vercel), explícame paso a paso, para alguien que empieza, qué cuenta crear y qué copiar. Si no estás seguro de dónde está algo en el panel actual de esa herramienta, dímelo en vez de inventarlo.
- Avísame si algo tiene costo o límite en el plan gratis (por ejemplo, cada cuánto permite correr la tarea diaria).
- Al terminar, ayúdame con el README, un diagrama de la arquitectura y la evidencia para mi portafolio.

RESPÓNDEME AHORA CON: 1) tu resumen del proyecto en 5 líneas, 2) el diagrama del flujo en texto, 3) la lista de cuentas que necesito crear, 4) tus dudas.`,
  ),
  { t: "p", text: "Ahora ejecuta el proyecto con estos 4 prompts, **de uno en uno**:" },
  prompt(
    "Paso 1: Tabla y login",
    `Proyecto: CRM personal para mis postulaciones de trabajo.
Stack: Next.js, Supabase, Resend y Vercel.

Paso 1: base de datos y login.
- Tabla "postulaciones": id, user_id, empresa, puesto, link, fecha_postulacion, estado (guardada | postulado | entrevista | oferta | rechazada), notas, creado_en.
- Login con correo (Supabase Auth).
- Seguridad: Row Level Security para que cada usuario vea solo sus filas.
Dame el SQL, los archivos de Next.js a crear y qué configurar en Supabase.
Cierra con una prueba: crear dos usuarios, insertar una fila con el primero y confirmar que el segundo no la ve.`,
  ),
  prompt(
    "Paso 2: Tablero",
    `Paso 2: tablero.
- Columnas por estado: Guardadas, Postulado, Entrevista, Oferta.
- Cada tarjeta muestra empresa, puesto y días desde que postulé.
- Botón "Nueva postulación" con formulario.
- Mover una tarjeta entre columnas (arrastrar o con botón).
- Ficha de la vacante con link y notas editables.
Diseño limpio y responsive. No agregues nada fuera de esto.
Prueba: crear 4 postulaciones y moverlas por todos los estados.`,
  ),
  prompt(
    "Paso 3: Correos",
    `Paso 3: seguimiento automático.
Regla: si una postulación lleva 7 días en "postulado" sin cambios, envíame un correo con Resend: "[Empresa]: hace 7 días postulaste a [puesto]. ¿Hacemos seguimiento?" con el link a la ficha.
- Usa una tarea programada diaria (cron de Vercel o de Supabase).
- Evita duplicados: guarda una marca "recordatorio_enviado".
- Dame una forma de probarlo sin esperar 7 días (por ejemplo, forzar una fecha antigua en una fila de prueba).`,
  ),
  prompt(
    "Paso 4: Importar link (el wow)",
    `Paso 4: importar desde un link.
Un campo "Pega el link de la vacante". Al enviarlo: descarga el contenido de la página, usa una API de un LLM para extraer empresa, puesto y descripción corta, y rellena el formulario para que YO lo revise antes de guardar.
Si la página no se puede leer (login, bloqueo), muestra un mensaje claro y deja el formulario vacío.
Prueba con 3 links de portales distintos y dime cuáles fallaron y por qué.`,
  ),
  turno('Tu turno: ¿Qué estados reales tiene tu proceso? (ej. "hablé con recruiter")'),
  evidencia(
    "**Evidencia para tu portafolio:** captura del tablero con al menos 8 postulaciones reales y un video corto (20 a 30 segundos) pegando un link y viendo cómo se llenan los campos.",
  ),
  promo(
    "Esto es un proyecto",
    `En Inspira Tech aprendes a construir proyectos como este de principio a fin con IA, con un programa de ${semanas} semanas.`,
  ),

  // ======================= PROYECTO 2 =======================
  { t: "project", n: 2, title: "Lector de boletas", solves: "subes una foto y tu gasto queda registrado." },
  { t: "mockup", kind: "boletas", caption: "De una foto a un gasto registrado: tú confirmas lo que la IA leyó" },
  {
    t: "specs",
    rows: [
      ["Pantallas", "Subir foto, lista de gastos y resumen del mes"],
      ["Datos", "Comercio, monto, fecha, categoría y la foto"],
      ["La parte con IA", "Lee la boleta y propone la categoría; tú confirmas o corriges"],
      ["Wow", "Te avisa cuando una categoría se acerca a tu presupuesto"],
      ["Stack", "Next.js · Supabase · API de visión · Vercel"],
    ],
  },
  { t: "h3", text: "Cómo se conecta (mapa del stack)" },
  {
    t: "diagram",
    text: `Celular (foto) ──> Next.js (en Vercel) ──> Supabase Storage (bucket privado)
                        │
                        └──> API de visión ──> JSON (comercio, monto, fecha, categoría)
                                   │
              formulario para confirmar ──> Supabase (tabla "gastos") ──> alerta (en la app o con Resend)`,
  },
  {
    t: "table",
    head: ["Pieza", "Qué hace", "Qué necesita para conectarse", "Clave"],
    rows: [
      ["Next.js", "Pantallas y rutas de servidor", "Variables de entorno", "n/a"],
      ["Supabase", "Login, tablas, y Storage para guardar las fotos", "URL + clave pública (app) y clave de servicio (servidor)", "Pública y secreta"],
      ["API de visión", "Lee la imagen y devuelve datos", "Su clave de API (solo desde el servidor)", "Secreta"],
      ["Resend (opcional)", "Correo de alerta de presupuesto", "Su clave de API", "Secreta"],
      ["Vercel", "Publica la app", "Variables de entorno copiadas ahí", "n/a"],
    ],
  },
  prompt(
    "Prompt maestro (pégalo después del Prompt 0 y antes de los pasos)",
    `Quiero construir un lector de boletas con IA y dejarlo listo para mostrar en mi portafolio. Te doy el proyecto completo y cómo se conectan las piezas. TODAVÍA NO escribas código: primero confirma que entendiste y dime tus dudas.

OBJETIVO
Subo la foto de una boleta, la IA lee comercio, monto, fecha y propone una categoría, yo confirmo, y mi gasto queda registrado con un resumen mensual y alertas de presupuesto.

STACK Y PARA QUÉ SIRVE CADA PIEZA
- Next.js: la app (pantallas y rutas de servidor).
- Supabase: login, base de datos y Storage (para las fotos), con seguridad por usuario (RLS).
- API de visión: lee la imagen de la boleta.
- Resend (opcional): correo cuando una categoría se acerca al presupuesto.
- Vercel: publica la app.

CÓMO SE CONECTA (respeta este flujo)
1. Desde el celular subo la foto a Next.js, que la guarda en un bucket PRIVADO de Supabase Storage (solo el dueño puede verla).
2. Una ruta de servidor envía la imagen a la API de visión (la clave nunca llega al navegador) y pide JSON estricto. Si un dato no se ve, devuelve null.
3. Muestro lo leído en un formulario editable. Solo cuando yo toco "Confirmar" se guarda el gasto en la tabla "gastos".
4. Un resumen mensual se calcula con consultas a la base de datos, y las alertas se disparan al cruzar 80% y 100% del presupuesto de una categoría, una sola vez por mes.

DATOS
Tabla "boletas": id, user_id, imagen_path, estado (pendiente | leida | confirmada), creado_en.
Tabla "gastos": id, user_id, boleta_id, comercio, monto, moneda, fecha, categoria, categoria_sugerida, creado_en.
Tabla "presupuestos": user_id, categoria, monto_mensual. Tabla "alertas_enviadas": user_id, categoria, mes, umbral.
RLS: cada usuario solo ve sus filas y sus archivos.

CLAVES Y VARIABLES DE ENTORNO
Públicas: URL de Supabase y clave pública. Secretas (solo servidor): clave de servicio de Supabase, clave de la API de visión y, si uso correo, la de Resend. Dame una tabla con el nombre, de dónde sale y si es pública o secreta, y genera el .env.example sin valores.

PLAN (un paso a la vez; no avances sin mi "listo")
1) Subir foto  2) Leer con IA  3) Guardar  4) Alertas
En cada paso dime: qué archivos creas, qué debo configurar yo y una prueba concreta.

LO QUE QUIERO QUE VIGILES
- Nunca guardar un gasto sin mi confirmación y nunca inventar datos que la IA no vio.
- Nunca exponer claves secretas ni dejar el bucket de fotos público.
- Antes de cada conexión (Supabase Storage, API de visión, Vercel), explícame paso a paso qué cuenta crear y qué copiar. Si no estás seguro de dónde está algo en el panel actual de esa herramienta, dímelo en vez de inventarlo.
- Avísame del costo por imagen de la API de visión y ayúdame a poner un límite de gasto.
- Al terminar, ayúdame con el README, un diagrama de la arquitectura y la evidencia para mi portafolio.

RESPÓNDEME AHORA CON: 1) tu resumen del proyecto en 5 líneas, 2) el diagrama del flujo en texto, 3) la lista de cuentas que necesito crear, 4) tus dudas.`,
  ),
  { t: "p", text: "Ahora ejecuta el proyecto con estos 4 prompts, **de uno en uno**:" },
  prompt(
    "Paso 1: Subir foto",
    `Proyecto: lector de boletas con IA.
Stack: Next.js, Supabase (base de datos y Storage), API de visión y Vercel.

Paso 1: subir foto.
- Pantalla con botón "Subir boleta" (desde el celular debe permitir usar la cámara).
- Guardar la imagen en un bucket privado de Supabase Storage.
- Tabla "boletas": id, user_id, imagen_path, estado (pendiente | leida | confirmada), creado_en.
- Lista con miniaturas. Acceso solo del dueño (RLS).
Prueba: subir una foto desde el celular y verla en la lista.`,
  ),
  prompt(
    "Paso 2: Leer con IA",
    `Paso 2: leer con IA.
Al subir, envía la imagen a una API de visión pidiendo JSON estricto con: comercio, monto_total (número), moneda, fecha (AAAA-MM-DD) y categoria_sugerida (una de: [TUS CATEGORÍAS]).
- Si un dato no se ve claro, devuelve null. NO inventes.
- Valida el JSON antes de usarlo.
- Muestra lo leído en un formulario editable.
Prueba con 5 boletas: una borrosa, una arrugada, una en otro idioma, una con varios impuestos y una imagen que no sea boleta. Dime qué falló.`,
  ),
  prompt(
    "Paso 3: Guardar",
    `Paso 3: confirmar y guardar.
- Nada se guarda como gasto hasta que yo toque "Confirmar".
- Si corrijo la categoría, guarda también la sugerida original (para medir cuántas veces se equivocó la IA).
- Lista de gastos con filtros por mes y categoría.
- Resumen del mes: total y total por categoría.
Prueba: confirmar 5 gastos y comparar a mano que el resumen suma bien.`,
  ),
  prompt(
    "Paso 4: Alertas",
    `Paso 4: alertas de presupuesto.
- Pantalla para definir un presupuesto mensual por categoría.
- Cuando el gasto de una categoría llegue al 80% y al 100%, mostrar un aviso en la app (y, opcional, un correo con Resend).
- Una alerta por umbral por mes, sin repetir.
Prueba: poner presupuesto de 100 en una categoría y registrar gastos hasta cruzar el 80% y el 100%.`,
  ),
  turno("Tu turno: ¿Qué categorías usas de verdad? (máx. 6)"),
  evidencia(
    "**Evidencia para tu portafolio:** foto de una boleta real al lado de la pantalla donde la IA ya la leyó, y una captura del resumen del mes con la alerta de presupuesto.",
  ),

  // ======================= PROYECTO 3 =======================
  {
    t: "project",
    n: 3,
    title: "App de aprendizaje con IA con tus apuntes",
    solves:
      'subes tus apuntes en PDF y le preguntas a la IA, por ejemplo "¿Qué es un agente de IA?", y te responde con lo que dicen tus propios documentos.',
  },
  { t: "mockup", kind: "apuntes", caption: "Respuestas con la página exacta de donde salió cada dato" },
  {
    t: "specs",
    rows: [
      ["Pantallas", "Biblioteca de PDFs y un chat"],
      ["Datos", "El texto en fragmentos, sus embeddings y la página"],
      ["La parte con IA", "Responde solo con tus PDFs; si no está ahí, te lo dice"],
      ["Wow", "Cita la página exacta y te arma un quiz para practicar"],
      ["Stack", "Next.js · pgvector · API de un LLM · Vercel"],
    ],
  },
  { t: "h3", text: "Cómo se conecta (mapa del stack)" },
  {
    t: "diagram",
    text: `SUBIR UN PDF
PDF ──> Next.js (en Vercel) ──> Supabase Storage + texto extraído POR PÁGINA
                                    └──> fragmentos ──> API de embeddings ──> Supabase (pgvector)

PREGUNTAR
Pregunta ──> embedding de la pregunta ──> búsqueda en pgvector (los 5 fragmentos más cercanos)
         ──> LLM (responde SOLO con esos fragmentos) ──> respuesta + cita (documento y página)`,
  },
  {
    t: "table",
    head: ["Pieza", "Qué hace", "Qué necesita para conectarse", "Clave"],
    rows: [
      ["Next.js", "Biblioteca de PDFs, chat y rutas de servidor", "Variables de entorno", "n/a"],
      ["Supabase", "Login, Storage de PDFs y base de datos con la extensión pgvector", "URL + clave pública (app) y clave de servicio (servidor)", "Pública y secreta"],
      ["API de embeddings", "Convierte texto en vectores para buscar por significado", "Su clave de API", "Secreta"],
      ["API de un LLM", "Redacta la respuesta con los fragmentos encontrados", "Su clave de API", "Secreta"],
      ["Vercel", "Publica la app", "Variables de entorno copiadas ahí", "n/a"],
    ],
  },
  {
    t: "callout",
    tone: "warn",
    text: "**Un error clásico:** el tamaño del vector en la base de datos tiene que ser **igual** al tamaño que devuelve el modelo de embeddings. Si cambias de modelo, hay que volver a generar los embeddings.",
  },
  prompt(
    "Prompt maestro (pégalo después del Prompt 0 y antes de los pasos)",
    `Quiero construir una app de aprendizaje con IA que responde preguntas usando SOLO mis apuntes en PDF (por ejemplo, "¿Qué es un agente de IA?"), y dejarla lista para mi portafolio. Te doy el proyecto completo y cómo se conectan las piezas. TODAVÍA NO escribas código: primero confirma que entendiste y dime tus dudas.

OBJETIVO
Subo PDFs, hago preguntas en un chat y la app responde con lo que dicen mis documentos, citando el documento y la página. Si la respuesta no está en mis apuntes, dice "No lo encuentro en tus apuntes". Además genera un quiz para practicar.

STACK Y PARA QUÉ SIRVE CADA PIEZA
- Next.js: la app (biblioteca de PDFs, chat y rutas de servidor).
- Supabase: login, Storage para los PDFs y base de datos con pgvector (búsqueda por significado), con RLS.
- API de embeddings: convierte cada fragmento y cada pregunta en un vector.
- API de un LLM: redacta la respuesta y el quiz, usando solo los fragmentos que le paso.
- Vercel: publica la app.

CÓMO SE CONECTA (respeta este flujo)
1. Subir: guardo el PDF en Storage y extraigo el texto POR PÁGINA (para poder citar la página). Si el PDF es escaneado y no tiene texto, aviso.
2. Indexar: divido el texto en fragmentos de 500 a 800 tokens con ~10% de solapamiento, sin cruzar documentos. Cada fragmento guarda documento_id y página. Genero el embedding de cada uno y lo guardo en una columna pgvector con índice.
3. Preguntar: genero el embedding de la pregunta, busco los 5 fragmentos más cercanos (con una función SQL en Supabase) y se los envío al LLM con la instrucción: "Responde únicamente con el contexto dado. Si no está, di exactamente: 'No lo encuentro en tus apuntes'. Cita documento y página."
4. Quiz: pido al LLM 5 preguntas de opción múltiple basadas solo en el texto de un documento o rango de páginas, cada una con la página donde está la respuesta.

DATOS
Tabla "documentos": id, user_id, nombre, storage_path, num_paginas.
Tabla "paginas": documento_id, numero_pagina, texto.
Tabla "fragmentos": id, documento_id, pagina, texto, embedding (vector con el tamaño EXACTO del modelo de embeddings).
RLS: cada usuario solo ve sus documentos y fragmentos.

CLAVES Y VARIABLES DE ENTORNO
Públicas: URL de Supabase y clave pública. Secretas (solo servidor): clave de servicio de Supabase, clave de embeddings y clave del LLM (pueden ser de proveedores distintos). Dame una tabla con el nombre, de dónde sale y si es pública o secreta, y genera el .env.example sin valores.

PLAN (un paso a la vez; no avances sin mi "listo")
1) Subir PDF  2) Fragmentar  3) Chat con citas  4) Quiz
En cada paso dime: qué archivos creas, qué debo configurar yo y una prueba concreta.

LO QUE QUIERO QUE VIGILES
- La app nunca debe inventar: si la respuesta no está en los fragmentos, debe negarse. Quiero una prueba con preguntas trampa.
- El tamaño del vector debe coincidir con el modelo de embeddings. Dime cuál elegiste, por qué, y cuánto costaría procesar 100 páginas.
- Nunca exponer claves secretas en el navegador ni en el código.
- Antes de cada conexión (Supabase con pgvector, embeddings, LLM, Vercel), explícame paso a paso qué cuenta crear y qué copiar. Si no estás seguro de dónde está algo en el panel actual de esa herramienta, dímelo en vez de inventarlo.
- Al terminar, ayúdame con el README, un diagrama de la arquitectura y la evidencia para mi portafolio.

RESPÓNDEME AHORA CON: 1) tu resumen del proyecto en 5 líneas, 2) el diagrama del flujo en texto, 3) la lista de cuentas que necesito crear, 4) tus dudas.`,
  ),
  { t: "p", text: "Ahora ejecuta el proyecto con estos 4 prompts, **de uno en uno**:" },
  prompt(
    "Paso 1: Subir PDF",
    `Proyecto: app de aprendizaje con IA que responde usando SOLO mis apuntes.
Stack: Next.js, Supabase con pgvector, API de un LLM y Vercel.

Paso 1: biblioteca de PDFs.
- Subir un PDF (límite de [X] MB) y guardarlo en Storage.
- Extraer el texto POR PÁGINA y guardarlo en la tabla "paginas": documento_id, numero_pagina, texto.
- Lista de documentos con nombre y número de páginas.
- Si el PDF es escaneado (sin texto), avisarlo.
Prueba: subir un PDF de más de 20 páginas (por ejemplo, una guía sobre agentes de IA) y verificar que la página 12 guardada coincide con la página 12 real.`,
  ),
  prompt(
    "Paso 2: Fragmentar",
    `Paso 2: fragmentos y embeddings.
- Divide el texto en fragmentos de unos 500 a 800 tokens con ~10% de solapamiento, sin cruzar documentos y guardando documento_id y página de origen.
- Genera el embedding de cada fragmento y guárdalo en una columna pgvector con índice.
- Dime qué modelo de embeddings usas, por qué, y cuánto costaría procesar 100 páginas.
Prueba: crea una función de búsqueda que, dada una pregunta, devuelva los 5 fragmentos más cercanos con su página. Pruébala con 5 preguntas cuya respuesta yo conozca, por ejemplo "¿Qué es un agente de IA?".`,
  ),
  prompt(
    "Paso 3: Chat con citas",
    `Paso 3: chat con citas.
Flujo: pregunta → buscar fragmentos → enviar al LLM SOLO esos fragmentos con esta instrucción: "Responde únicamente con el contexto dado. Si la respuesta no está, di exactamente: 'No lo encuentro en tus apuntes'. Cita documento y página de cada afirmación."
- Muestra la respuesta con chips de cita clicables que abran la página.
Prueba: pregunta "¿Qué es un agente de IA?" y verifica que cite la página correcta.
Prueba trampa: hazle 3 preguntas cuya respuesta NO esté en los PDFs. Debe negarse las 3 veces.`,
  ),
  prompt(
    "Paso 4: Quiz",
    `Paso 4: quiz.
Botón "Practicar" en un documento o rango de páginas: genera 5 preguntas de opción múltiple basadas SOLO en ese texto, con 4 opciones, la correcta y la página donde está la respuesta.
- Al responder, muestra si acertó y la cita.
Prueba: genera un quiz y verifica a mano que las 5 respuestas correctas realmente estén en la página indicada.`,
  ),
  turno(
    "Tu turno: ¿Qué curso, clase o tema vas a cargar primero? (un buen primer PDF: algo que quieras aprender, como una guía sobre agentes de IA)",
  ),
  evidencia(
    '**Evidencia para tu portafolio:** captura del chat respondiendo con su cita de página y otra de la "pregunta trampa" donde dice que no lo encuentra (demuestra que no inventa).',
  ),
  promo(
    "Hasta acá llegas con los prompts",
    "Si quieres aprenderlo en clases, con un calendario claro para terminar tu proyecto, abrimos convocatoria en Inspira Tech.",
  ),

  // ======================= PROYECTO 4 =======================
  {
    t: "project",
    n: 4,
    title: "Radar de becas con IA",
    solves:
      "las mejores convocatorias de becas internacionales para programas, conferencias y más llegan a ti. No te pierdes ninguna.",
  },
  { t: "mockup", kind: "becas", caption: "Cada convocatoria con su puntaje según tu perfil" },
  {
    t: "specs",
    rows: [
      ["Pantallas", "Lista de convocatorias, filtros y tus guardadas"],
      ["Datos", "Nombre, link, requisitos, país y fecha de cierre"],
      ["Automático", "Revisa cada día las webs que lo permitan, sin duplicar"],
      ["Wow", "La IA compara cada beca con tu perfil y le pone puntaje"],
      ["Stack", "Cloudflare · Apify · Supabase · Resend"],
    ],
  },
  { t: "h3", text: "Cómo se conecta (mapa del stack)" },
  {
    t: "diagram",
    text: `Cloudflare Worker (tarea programada, 1 vez al día)
   ├──> Apify o RSS (trae las convocatorias de las webs permitidas)
   ├──> normaliza los datos ──> Supabase (tabla "becas", sin duplicar por link)
   ├──> API de un LLM (puntaje contra tu perfil) ──> Supabase
   └──> Resend (correo diario con las mejores)

Panel en Next.js (en Vercel) ──> lee Supabase ──> lista, filtros y guardadas`,
  },
  {
    t: "table",
    head: ["Pieza", "Qué hace", "Qué necesita para conectarse", "Clave"],
    rows: [
      ["Cloudflare (Worker)", "Ejecuta la tarea diaria", "Un programa (cron, la hora va en UTC) y sus secretos", "Secretas"],
      ["Apify", "Extrae el contenido de las webs que lo permiten", "Su token de API", "Secreta"],
      ["Supabase", "Guarda becas, tu perfil, guardadas y logs", "URL + clave de servicio (Worker) y clave pública (panel)", "Pública y secreta"],
      ["API de un LLM", "Compara cada beca con tu perfil y da puntaje", "Su clave de API", "Secreta"],
      ["Resend", "Envía el correo diario", "Su clave de API", "Secreta"],
      ["Next.js + Vercel", "El panel", "Variables de entorno", "n/a"],
    ],
  },
  {
    t: "callout",
    tone: "warn",
    text: "La tarea diaria tiene límites de tiempo por ejecución. Si la extracción es pesada, que Apify haga el trabajo grande y el Worker solo la dispare y lea el resultado.",
  },
  prompt(
    "Prompt maestro (pégalo después del Prompt 0 y antes de los pasos)",
    `Quiero construir un radar de becas con IA y dejarlo listo para mi portafolio. Te doy el proyecto completo y cómo se conectan las piezas. TODAVÍA NO escribas código: primero confirma que entendiste y dime tus dudas.

OBJETIVO
Que las mejores convocatorias de becas internacionales (programas, conferencias y más) lleguen a mí: se revisan solas cada día, se guardan sin duplicar, la IA les pone un puntaje según mi perfil y recibo un correo con las mejores.

STACK Y PARA QUÉ SIRVE CADA PIEZA
- Cloudflare Workers: ejecuta la tarea diaria (Cron Trigger).
- Apify: extrae el contenido de las webs que lo permitan (o uso RSS/API si existe).
- Supabase: base de datos (becas, mi perfil, guardadas, logs) con RLS para lo personal.
- API de un LLM: compara cada convocatoria con mi perfil.
- Resend: envía el correo diario.
- Next.js en Vercel: el panel para ver, filtrar y guardar.

CÓMO SE CONECTA (respeta este flujo)
1. Cada día a las [HORA, en UTC], el Worker se ejecuta. Para cada web aprobada trae las convocatorias (vía Apify, RSS o API).
2. Normaliza cada una a: nombre, link, requisitos, pais, tipo (beca | programa | conferencia), fecha_cierre y fuente. La guarda en Supabase con el LINK como clave única (upsert) para no duplicar.
3. Para las nuevas, llama al LLM con mi perfil y los requisitos, y guarda: puntaje (0 a 100 o null si no hay información suficiente), requisitos que cumplo, los que no, y una frase de justificación.
4. Si hay convocatorias con puntaje mayor a [70] o que cierran en menos de 7 días, envía UN correo diario con Resend.
5. Si una web falla, el flujo sigue con las demás y se anota el error en la tabla "logs".
6. El panel en Next.js solo LEE de Supabase con la clave pública y RLS.

DATOS
Tabla "becas": id, nombre, link (único), requisitos, pais, tipo, fecha_cierre, fuente, puntaje, justificacion, creado_en.
Tabla "perfil": user_id, carrera, nivel, pais, idiomas, intereses. Tabla "guardadas": user_id, beca_id. Tabla "logs": fecha, fuente, error.

CLAVES Y VARIABLES DE ENTORNO
Secretas en el Worker: clave de servicio de Supabase, token de Apify, clave del LLM, clave de Resend. Públicas en el panel: URL de Supabase y clave pública. Dame una tabla con el nombre, de dónde sale, si es pública o secreta, y cómo guardarla en el Worker (como secreto) y en Vercel. Genera el .env.example sin valores.

PLAN (un paso a la vez; no avances sin mi "listo")
1) Elegir webs (evaluar, NO construir)  2) Flujo diario  3) Panel  4) Puntaje y alertas
En cada paso dime: qué archivos creas, qué debo configurar yo y una prueba concreta.

LO QUE QUIERO QUE VIGILES
- Antes de automatizar cada web, revisa robots.txt y términos de uso. Si no lo permiten, descártala y dímelo.
- El puntaje nunca se inventa: si falta información, es null.
- Nunca exponer claves secretas en el navegador ni en el código.
- Antes de cada conexión (Cloudflare, Apify, Supabase, Resend, Vercel), explícame paso a paso qué cuenta crear y qué copiar. Si no estás seguro de dónde está algo en el panel actual de esa herramienta, dímelo en vez de inventarlo.
- Avísame de costos y límites del plan gratis (tiempo del Worker, créditos de Apify, costo del LLM).
- Al terminar, ayúdame con el README, un diagrama de la arquitectura y la evidencia para mi portafolio.

RESPÓNDEME AHORA CON: 1) tu resumen del proyecto en 5 líneas, 2) el diagrama del flujo en texto, 3) la lista de cuentas que necesito crear, 4) tus dudas.`,
  ),
  {
    t: "callout",
    tone: "tip",
    text: "**Idea estratégica:** no automatices algo que no has hecho a mano. Por eso el paso 1 es evaluar las webs, no construir.",
  },
  { t: "p", text: "Ahora ejecuta el proyecto con estos 4 prompts, **de uno en uno**:" },
  prompt(
    "Paso 1: Elegir webs",
    `Proyecto: radar de becas con IA.
Stack: Cloudflare (Workers con tarea programada), Apify, Supabase y Resend.

Paso 1: antes de automatizar, evalúa estas webs: [PEGA 3 A 5 URLS].
Para cada una dime: ¿permite lectura automatizada (revisa robots.txt y términos)?, ¿el listado es público o pide login?, ¿qué estructura tiene (lista, paginación, fechas)?, ¿hay RSS o API?
Recomienda un método por web (RSS, API o extracción con Apify) o descártala.
Entrégalo en una tabla con los campos que podemos extraer de cada una. No construyas nada todavía.`,
  ),
  prompt(
    "Paso 2: Flujo diario",
    `Paso 2: flujo diario.
Cada día a las [HORA]: una tarea programada en Cloudflare (Worker con Cron Trigger) ejecuta la extracción de cada web aprobada, normaliza a nombre, link, requisitos, pais, fecha_cierre y fuente, y guarda en la tabla "becas" de Supabase usando el link como clave única (upsert, sin duplicados).
- Si una web falla, el flujo continúa con las demás y registra el error en una tabla "logs".
Antes de escribir código, explícame cómo funciona la tarea programada, qué cuentas debo crear y cómo probar cada parte sin esperar al día siguiente.`,
  ),
  prompt(
    "Paso 3: Panel",
    `Paso 3: panel en Next.js.
- Lista de becas con filtros por país, tipo (beca, programa, conferencia) y fecha de cierre, y marca de "nuevas hoy".
- Botón guardar y vista "mis guardadas" con los días que faltan.
- Las convocatorias vencidas se ocultan por defecto.
Prueba: ejecutar el flujo dos días seguidos y verificar que no hay duplicados.`,
  ),
  prompt(
    "Paso 4: Puntaje y alertas",
    `Paso 4: puntaje con IA y alertas.
- Guarda mi perfil: carrera, nivel, país, idiomas, intereses.
- Para cada convocatoria nueva, usa un LLM para comparar sus requisitos con mi perfil y devolver JSON: puntaje (0 a 100), requisitos que cumplo, los que no, y una frase de justificación.
- Si no hay información suficiente para evaluar, el puntaje es null. No lo inventes.
- Muestra el puntaje en cada tarjeta.
- Con Resend, envíame un correo diario solo con las de puntaje mayor a [70] o que cierren en menos de 7 días.
Prueba con 5 convocatorias que yo ya sé si me aplican y compara.`,
  ),
  turno("Tu turno: 3 webs de becas o convocatorias que ya revisas a mano."),
  { t: "callout", tone: "warn", text: "Revisa los términos de cada web antes de automatizar la lectura." },
  evidencia(
    "**Evidencia para tu portafolio:** captura del panel con convocatorias reales y puntaje, y una captura del correo diario que te llega.",
  ),

  // ======================= PROYECTO 5 =======================
  {
    t: "project",
    n: 5,
    title: "Bot de pedidos para tu negocio",
    solves:
      "tus clientes piden por chat y tú ves todo en un panel. El ejemplo es una tienda de ropa, pero sirve para cualquier negocio que hoy toma pedidos por mensajes.",
  },
  { t: "mockup", kind: "pedidos", caption: "El pedido por chat llega ordenado al panel de una tienda de ropa" },
  {
    t: "specs",
    rows: [
      ["Pantallas", "El chat en Telegram y un panel con los pedidos"],
      ["Datos", "Cliente, productos, talla, total, entrega y estado"],
      ["La parte con IA", 'Convierte "quiero 2 polos negros talla M" en un pedido y pregunta lo que falta'],
      ["Wow", "Avisa al cliente solo cuando su pedido está listo"],
      ["Stack", "Telegram Bot · Cloudflare · Supabase · Next.js"],
    ],
  },
  { t: "h3", text: "Cómo se conecta (mapa del stack)" },
  {
    t: "diagram",
    text: `PEDIR
Cliente (Telegram) ──> webhook ──> Cloudflare Worker ──> LLM (extrae el pedido)
                                        └──> Supabase (tablas "conversaciones" y "pedidos")
                                        └──> responde al cliente por Telegram

AVISAR
Panel Next.js (en Vercel) ──> lee Supabase en vivo ──> botón "Listo" ──> Telegram (aviso al cliente)`,
  },
  {
    t: "table",
    head: ["Pieza", "Qué hace", "Qué necesita para conectarse", "Clave"],
    rows: [
      ["Telegram Bot", "El canal por donde escribe el cliente", "Token que te da BotFather y registrar la dirección (webhook) de tu Worker", "Secreta"],
      ["Cloudflare (Worker)", "Recibe los mensajes y ejecuta la lógica", "Una dirección pública con HTTPS y sus secretos", "Secretas"],
      ["API de un LLM", "Convierte el mensaje en un pedido estructurado", "Su clave de API", "Secreta"],
      ["Supabase", "Guarda conversaciones, pedidos y estados", "URL + clave de servicio (Worker y servidor) y clave pública (panel)", "Pública y secreta"],
      ["Next.js + Vercel", "El panel de pedidos", "Variables de entorno", "n/a"],
    ],
  },
  {
    t: "callout",
    tone: "warn",
    text: "**Dos detalles que se olvidan:** (1) el bot pregunta de a una cosa, así que necesita **guardar el borrador del pedido** de cada conversación; (2) el webhook debe verificar que el mensaje realmente viene de Telegram (Telegram permite configurar un secreto para eso).",
  },
  prompt(
    "Prompt maestro (pégalo después del Prompt 0 y antes de los pasos)",
    `Quiero construir un bot de pedidos por Telegram para una tienda de [TIPO DE NEGOCIO, ej. ropa] y dejarlo listo para mi portafolio. Te doy el proyecto completo y cómo se conectan las piezas. TODAVÍA NO escribas código: primero confirma que entendiste y dime tus dudas.

OBJETIVO
Que los clientes pidan por chat en lenguaje natural (por ejemplo "quiero 2 polos negros talla M"), que el bot arme el pedido y pregunte solo lo que falta, y que yo vea y gestione los pedidos en un panel. Al marcar un pedido como "listo", el cliente recibe un aviso.

STACK Y PARA QUÉ SIRVE CADA PIEZA
- Telegram Bot: el canal del cliente.
- Cloudflare Workers: recibe los mensajes del bot (webhook) y ejecuta la lógica.
- API de un LLM: convierte el mensaje en un pedido estructurado.
- Supabase: base de datos (catálogo, conversaciones, pedidos, logs) con login para el panel.
- Next.js en Vercel: el panel de pedidos.

CÓMO SE CONECTA (respeta este flujo)
1. El cliente escribe al bot. Telegram envía el mensaje al Worker por webhook. El Worker verifica el secreto de Telegram antes de procesar nada.
2. El Worker carga el borrador de pedido de ese chat desde Supabase (tabla "conversaciones"), llama al LLM con el catálogo y el mensaje, y obtiene JSON: productos [{nombre, talla, cantidad}], fecha_entrega, nombre_cliente, direccion_o_recojo. Lo que falte queda en null.
3. Si falta algo, el bot pregunta SOLO eso, una pregunta a la vez, y guarda el borrador actualizado.
4. Cuando está completo, el bot muestra un resumen con el total calculado POR CÓDIGO (no por el LLM) y pide "Confirmar". Al confirmar, se crea el pedido en la tabla "pedidos".
5. El panel en Next.js lee "pedidos" en vivo (Realtime de Supabase). Cuando yo toco "Listo", el servidor actualiza el estado y envía UN mensaje al cliente por Telegram; se marca "aviso_enviado" para no repetirlo.

DATOS
Catálogo: [PRODUCTO - TALLAS - PRECIO]. Horario: [HORARIO].
Tabla "conversaciones": chat_id, borrador (json), actualizado_en.
Tabla "pedidos": id, chat_id, cliente, productos (json), total, fecha_entrega, entrega (envio | recojo), direccion, estado (nuevo | preparando | listo | entregado), aviso_enviado (boolean), creado_en.
Tabla "logs": fecha, origen, error. RLS en las tablas que lee el panel.

CLAVES Y VARIABLES DE ENTORNO
Secretas en el Worker: token del bot, secreto del webhook, clave del LLM y clave de servicio de Supabase. En Vercel (servidor): clave de servicio de Supabase y token del bot (para el aviso "listo"). Públicas en el panel: URL de Supabase y clave pública. Dame una tabla con el nombre, de dónde sale y si es pública o secreta, y genera el .env.example sin valores.

PLAN (un paso a la vez; no avances sin mi "listo")
1) Crear el bot  2) Pedidos con IA  3) Panel  4) Avisos
En cada paso dime: qué archivos creas, qué debo configurar yo y una prueba concreta.

LO QUE QUIERO QUE VIGILES
- El bot nunca inventa productos, tallas ni precios fuera del catálogo. Si piden algo que no existe, lo dice y ofrece alternativas.
- El total lo calcula el código, no el LLM.
- Nunca exponer claves secretas en el navegador ni en el código.
- Antes de cada conexión (BotFather, Cloudflare, Supabase, Vercel), explícame paso a paso qué cuenta crear y qué copiar. Si no estás seguro de dónde está algo en el panel actual de esa herramienta, dímelo en vez de inventarlo.
- Avísame de costos y límites del plan gratis.
- Al terminar, ayúdame con el README, un diagrama de la arquitectura y la evidencia para mi portafolio.

RESPÓNDEME AHORA CON: 1) tu resumen del proyecto en 5 líneas, 2) el diagrama del flujo en texto, 3) la lista de cuentas que necesito crear, 4) tus dudas.`,
  ),
  { t: "p", text: "Ahora ejecuta el proyecto con estos 4 prompts, **de uno en uno**:" },
  prompt(
    "Paso 1: Crear el bot",
    `Proyecto: bot de pedidos por Telegram para una tienda de [TIPO DE NEGOCIO, ej. ropa].
Stack: Telegram Bot, Cloudflare (Workers), Supabase y Next.js.

Paso 1: crear y conectar el bot.
- Explícame cómo crear el bot con BotFather y guardar el token como secreto, sin ponerlo en el código.
- Crea un Worker de Cloudflare que reciba los mensajes del bot (webhook), responda "Hola, soy [NOMBRE DE LA TIENDA]. ¿Qué te gustaría pedir?" y guarde cada mensaje en Supabase, tabla "mensajes": chat_id, texto, fecha.
Prueba: escribirle al bot y ver la fila en Supabase.`,
  ),
  prompt(
    "Paso 2: Pedidos con IA",
    `Paso 2: pedidos con IA.
Catálogo: [PRODUCTO - TALLAS - PRECIO, ej. Polo negro - S, M, L - 45; Jean mom fit - 26 a 32 - 120; Casaca denim - M, L - 160].
Horario de atención: [HORARIO].
- Cuando el cliente escriba un pedido en lenguaje natural, usa un LLM para extraer JSON: productos [{nombre, talla, cantidad}], fecha_entrega, nombre_cliente y direccion_o_recojo. Lo que falte queda en null.
- Si falta algo (talla, dirección, fecha), el bot pregunta SOLO lo que falta, una pregunta a la vez.
- Cuando esté completo, muestra un resumen con el total calculado por código (no por el LLM) y pide "Confirmar".
- Nunca inventes productos, tallas ni precios fuera del catálogo. Si piden algo que no existe, dilo y ofrece alternativas.
Prueba con: "quiero 2 polos negros talla M", "lo de siempre", "algo para el frío" y un producto que no existe.`,
  ),
  prompt(
    "Paso 3: Panel",
    `Paso 3: panel de pedidos.
- Tabla "pedidos": cliente, chat_id, productos (json), total, fecha_entrega, estado (nuevo | preparando | listo | entregado).
- Panel en Next.js con login, KPIs del día (pedidos, ventas, pendientes) y lista ordenada por entrega, con botones para cambiar el estado.
- Actualización en vivo (realtime de Supabase).
Prueba: crear 3 pedidos desde Telegram y verlos aparecer sin recargar.`,
  ),
  prompt(
    "Paso 4: Avisos",
    `Paso 4: avisos al cliente.
- Cuando un pedido pase a "listo", el bot le escribe: "Tu pedido #[n] está listo 🎉". Solo una vez, aunque el estado cambie de nuevo.
- No enviar nada en otros estados.
- Si el chat_id no es válido, registrar el error en "logs".
Prueba: cambiar el estado de un pedido de ida y vuelta y comprobar que llega un solo aviso.`,
  ),
  turno("Tu turno: ¿Qué negocio real conoces que tome pedidos por WhatsApp, Instagram o chat?"),
  evidencia(
    "**Evidencia para tu portafolio:** captura de la conversación con el bot (de principio a fin) y del panel con pedidos en distintos estados.",
  ),
  promo(
    "Ya elegiste tu proyecto. Lo difícil es terminarlo",
    `Un programa con fecha de inicio y calendario de ${semanas} semanas ayuda a que no se quede para después.`,
  ),

  // ======================= DESPUÉS DE CONSTRUIRLO =======================
  { t: "h2", text: "Después de construirlo: 5 cosas que hacen que un proyecto cuente en tu portafolio" },

  { t: "h3", text: "1. Deja que Claude te explique cómo conectar cada parte del stack, paso a paso" },
  {
    t: "p",
    text: "Cada proyecto de esta guía trae su mapa de conexiones y su prompt maestro. Cuando llegues a conectar algo concreto, usa este prompt para ir más a fondo.",
  },
  {
    t: "p",
    text: "La mayoría de las herramientas de estos proyectos tienen **plan gratis** para empezar (por ejemplo Supabase, Vercel, Cloudflare, Resend o Telegram). Revisa los límites vigentes de cada una. Lo que sí suele cobrar por uso son las APIs de IA (el LLM o la visión): mira el precio antes de usarlas y pon un límite de gasto en tu cuenta.",
  },
  prompt(
    "Prompt para conectar dos herramientas",
    `Explícame cómo conectar [HERRAMIENTA A] con [HERRAMIENTA B] para este proyecto, paso a paso y para alguien que recién empieza.
Dime: qué cuenta debo crear, qué clave o dato debo copiar, dónde guardarlo (variable de entorno, nunca en el código), y cómo comprobar que quedó conectado.
Si hay un costo o un límite del plan gratis que me pueda sorprender, avísame antes.`,
  ),

  { t: "h3", text: "2. Pídele que te explique el sistema: los flujos y la arquitectura" },
  {
    t: "p",
    text: "Si no puedes explicar cómo funciona tu proyecto, en una entrevista se nota. Que Claude te lo explique, y luego tú lo repites con tus palabras.",
  },
  prompt(
    "Prompt de arquitectura (para entender y defender tu proyecto)",
    `Explícame cómo funciona lo que construimos, como si me fueran a preguntar en una entrevista:
1. Arquitectura: qué partes hay y cómo se conectan (haz un diagrama en texto).
2. Flujo de datos de punta a punta, con un ejemplo real.
3. Por qué elegimos cada herramienta y qué alternativa había.
4. Qué pasa cuando algo falla y cómo lo manejamos.
5. Qué cambiaría si tuviera 1000 usuarios en vez de 1.
Al final, hazme 5 preguntas de entrevista sobre mi proyecto y corrígeme mis respuestas.`,
  ),

  { t: "h3", text: "3. Lánzalo: mejor hecho que perfecto" },
  {
    t: "p",
    text: "No esperes a que esté perfecto. Un proyecto que ya está en línea y que otras personas probaron vale más que uno \"casi listo\" en tu computadora. **No hay nada mejor que un producto que recibe feedback.**",
  },
  {
    t: "list",
    ordered: true,
    items: [
      "Pásaselo a 3 a 5 personas reales (amistades, familia, alguien del público al que le sirve).",
      "Míralas usarlo sin explicarles nada. Anota dónde se traban.",
      "Arregla lo más importante y vuelve a lanzar.",
    ],
  },
  prompt(
    "Prompt de feedback (para probarlo con usuarios)",
    `Quiero probar mi proyecto con 5 personas reales. Arma:
1. Un guion de prueba de 5 minutos (3 tareas que deben poder hacer sin ayuda).
2. 6 preguntas de feedback (qué entendieron, qué les confundió, qué usarían, qué extrañaron, qué cambiarían, si lo recomendarían).
3. Una tabla para anotar lo que observe y priorizar qué arreglar primero.`,
  ),

  { t: "h3", text: "4. Junta la evidencia mientras lo construyes" },
  {
    t: "p",
    text: 'Es lo que convierte "hice un proyecto" en "resolví un problema". Guarda:',
  },
  {
    t: "list",
    items: [
      "**Capturas** de cada pantalla importante (las marcadas como \"Evidencia para tu portafolio\" en cada proyecto).",
      "Un **video demo** de 30 a 60 segundos mostrando el flujo completo.",
      "**Evidencia de usuarios:** una frase de feedback real, cuántas personas lo probaron, qué cambiaste gracias a eso.",
      'Un **número simple** si lo tienes (ej. "5 personas lo usaron esta semana").',
    ],
  },

  { t: "h3", text: "5. Colócalo en tu portafolio tech" },
  { t: "p", text: "Una página por proyecto, con este orden:" },
  {
    t: "list",
    ordered: true,
    items: [
      "El problema en una frase.",
      "Una foto o video demo arriba.",
      "Cómo funciona (el diagrama de la arquitectura).",
      'Una decisión que tomaste y por qué (ej. "la IA propone, yo confirmo").',
      "Evidencia de usuarios o resultado.",
      "Link al proyecto y al repositorio.",
    ],
  },
  prompt(
    "Prompt para armar la página de tu proyecto",
    `Con este README y estas capturas, arma la página de caso de mi proyecto para mi portafolio, con este orden: problema, demo, cómo funciona, decisión de diseño, resultado o feedback de usuarios, links. Tono claro y directo, sin frases de relleno. Si falta algún dato (por ejemplo, un resultado), dímelo en vez de inventarlo.`,
  ),
  {
    t: "callout",
    tone: "warn",
    text: "Nunca subas claves de API ni datos personales. Usa variables de entorno y datos de ejemplo en tu demo.",
  },
  promo(
    "Tu portafolio es la evidencia",
    "En Inspira Tech terminas un proyecto digital hecho con IA que puedes mostrar, con clases, calendario y acompañamiento.",
  ),

  // ======================= CIERRE =======================
  { t: "h2", text: "Recap" },
  {
    t: "list",
    items: [
      "Prompt claro primero, código después.",
      "Un paso, una prueba. Si no lo probaste, no lo terminaste.",
      "La IA propone, tú decides.",
      "Mejor hecho que perfecto: lánzalo y recibe feedback.",
      "Un proyecto terminado y bien contado vale más que cinco a medias. Para eso es el programa de Inspira Tech.",
    ],
  },
  { t: "h2", text: "Reto para ti" },
  {
    t: "p",
    text: "Elige un proyecto, cámbialo por **tu** caso real y publica el paso 1 esta semana. Cuéntalo y etiquétanos.",
  },
  promo(
    "¿Te quedaste con ganas de más?",
    `Lo que acabas de ver es la versión corta: los pasos y los prompts. Lo que no cabe en una página es aprenderlo bien, en clases y con un calendario, para construir un proyecto completo con IA y terminar con algo publicado. Abrimos convocatoria en Inspira Tech: ${semanas} semanas de clases para hacer un proyecto digital con IA. Empezamos el ${inicio}: arranca el año con un proyecto publicado, no con la lista de pendientes.`,
    true,
  ),
];

export const portafolioProyectos: Recurso = {
  id: "5-proyectos-portafolio",
  title: "5 proyectos que puedes construir con Claude para tu portafolio tech",
  subtitle: "No importa si recién estás iniciando. Prompts paso a paso para construirlos con IA.",
  description:
    "Cinco proyectos con pantallas, datos, parte con IA y 4 prompts listos por proyecto (uno por paso), más qué hacer después para lanzarlos y mostrarlos en tu portafolio.",
  includes: [
    "5 proyectos con pantallas, datos y la parte con IA",
    "Un mapa de conexiones y un prompt maestro por proyecto",
    "4 prompts listos por proyecto, uno por cada paso",
    "Cómo lanzarlo, probarlo con usuarios y llevarlo a tu portafolio",
  ],
  format: "Guía · 5 proyectos · 33 prompts",
  content,
};
