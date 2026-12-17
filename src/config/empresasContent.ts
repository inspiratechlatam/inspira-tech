/**
 * Textos de la página /empresas (oculta) en español e inglés.
 * Español: trato de "usted", lenguaje simple y sin jerga. Sin nombres de clientes ni fuentes externas.
 */
export type Lang = "es" | "en";

type Plan = {
  name: string;
  tagline: string;
  features: string[];
  price: string;
  recommended?: boolean;
};

export type EmpresasContent = {
  subject: string;
  docTitle: string;
  navCta: string;
  hero: { tag: string; title: string; subtitle: string; cta: string; note: string };
  trust: { items: { value: string; label: string }[] };
  why: { title: string; subtitle: string; cards: { title: string; text: string }[] };
  beforeAfter: {
    eyebrow: string;
    title: string;
    subtitle: string;
    todayLabel: string;
    withLabel: string;
    today: string[];
    todayResult: string;
    with: string[];
    withResult: string;
    note: string;
  };
  areas: { title: string; subtitle: string; deliverable: string; items: { tab: string; case: string; deliverable: string }[] };
  method: { title: string; steps: { title: string; text: string }[] };
  caseStudy: {
    eyebrow: string;
    title: string;
    subtitle: string;
    challengeLabel: string;
    challenge: string;
    solutionLabel: string;
    solution: string;
    resultLabel: string;
    result: string;
  };
  evidence: {
    title: string;
    cases: { industry: string; stat: string; text: string; url: string }[];
    linkLabel: string;
    note: string;
  };
  plans: {
    title: string;
    subtitle: string;
    cta: string;
    recommended: string;
    includes: string;
    list: Plan[];
    compareTitle: string;
    compare: { label: string; values: string[] }[];
  };
  calc: {
    title: string;
    intro: string;
    people: string;
    hours: string;
    hoursHelp: string;
    cost: string;
    costHelp: string;
    hoursLabel: string;
    moneyLabel: string;
    fteLabel: (fte: string) => string;
    cta: string;
    note: string;
  };
  leader: { title: string; name: string; role: string; bio: string; credentialsTitle: string; credentials: string[]; linkedin: string };
  faq: { title: string; items: { q: string; a: string }[] };
  form: {
    title: string;
    subtitle: string;
    urgency: string;
    fields: { name: string; company: string; role: string; email: string; size: string; process: string };
    sizes: string[];
    submit: string;
    privacy: string;
    done: string;
    required: string;
  };
};

export const content: Record<Lang, EmpresasContent> = {
  es: {
    subject: "Diagnóstico gratuito para mi equipo",
    docTitle: "Inspira Tech para empresas - Capacitación práctica en IA",
    navCta: "Agenda un diagnóstico",
    hero: {
      tag: "Para empresas",
      title: "Su equipo ya usa IA. Ahora, que le delegue trabajo real.",
      subtitle:
        "Capacitamos a su equipo con ejercicios reales de su propio trabajo. Cada persona termina con una tarea de su área que ya funciona con IA y que puede usar al día siguiente.",
      cta: "Agenda un diagnóstico gratuito de 20 min",
      note: "Clases en vivo por internet · Con grabaciones",
    },
    trust: {
      items: [
        { value: "+600", label: "personas capacitadas en IA, de más de 5 países" },
        { value: "+3", label: "programas hechos a la medida de empresas" },
        { value: "+1,500", label: "personas que postularon a nuestros programas" },
      ],
    },
    why: {
      title: "Convierta el trabajo manual de su equipo en procesos que se hacen solos",
      subtitle: "Su empresa ya es buena en lo que hace. Capacitamos a su equipo para que las tareas repetitivas pasen a procesos con IA que funcionan casi solos, y así dediquen su tiempo a lo que hace crecer el negocio.",
      cards: [
        { title: "Su equipo gana horas", text: "Los informes, resúmenes y Excel que hoy toman horas se terminan en minutos." },
        { title: "Se aplica desde el primer día", text: "Practican con casos de su propio trabajo, no con ejemplos de libro." },
        { title: "Quedan con autonomía", text: "Aprenden a pedirle tareas a la IA y a revisar que el resultado esté bien." },
      ],
    },
    beforeAfter: {
      eyebrow: "Un ejemplo",
      title: "Así cambia una tarea que casi todas las empresas tienen",
      subtitle: "Tomemos el informe mensual de gestión: el documento que resume los números del mes para que gerencia tome decisiones.",
      todayLabel: "Cómo se hace hoy",
      withLabel: "Cómo se hace con IA",
      today: [
        "Juntar a mano los Excel de varias áreas o sedes",
        "Armar los gráficos uno por uno",
        "Escribir las conclusiones y recomendaciones",
        "Preparar la presentación y corregir versiones",
      ],
      todayResult: "Toma varias horas cada mes.",
      with: [
        "La IA lee el Excel del mes",
        "Detecta lo importante y escribe las conclusiones",
        "Prepara el informe y la presentación con su marca",
        "Se repite sola cada mes",
      ],
      withResult: "Toma minutos. Solo falta que un especialista lo revise.",
      note: "Es un ejemplo. En el diagnóstico medimos cuánto tiempo toma realmente en su equipo.",
    },
    areas: {
      title: "Un ejemplo útil para cada área de su empresa",
      subtitle: "Usamos los documentos y formatos de su empresa, para que lo aprendido se use desde el día siguiente.",
      deliverable: "Lo que se lleva cada persona",
      items: [
        {
          tab: "Operaciones",
          case: "Informe mensual de gestión: se pasa del Excel de indicadores al informe y a la presentación para gerencia.",
          deliverable: "Un asistente que prepara el informe cada mes.",
        },
        {
          tab: "Finanzas",
          case: "Unir varios Excel, controlar los pagos a proveedores y preparar reportes para gerencia.",
          deliverable: "Un proceso que junta la información y un reporte que se arma solo.",
        },
        {
          tab: "Comercial",
          case: "Propuestas, actas de reunión y correos de seguimiento con el tono de su empresa, conectados a su correo y calendario.",
          deliverable: "Un asistente que redacta propuestas comerciales.",
        },
        {
          tab: "Marketing",
          case: "Calendario de contenidos y piezas de campaña con la voz de su marca.",
          deliverable: "Un asistente que conoce su marca y su forma de hablar.",
        },
        {
          tab: "RR.HH.",
          case: "Descripciones de puesto, materiales de bienvenida para nuevos ingresos y respuestas a consultas sobre políticas internas.",
          deliverable: "Un asistente con sus políticas que responde las dudas del equipo.",
        },
      ],
    },
    method: {
      title: "Se aprende haciendo, con sus propios casos",
      steps: [
        { title: "Conocemos a su equipo", text: "Una encuesta corta nos dice qué tareas hacen y qué tanto saben de IA." },
        { title: "Preparamos ejemplos suyos", text: "Armamos los ejercicios con los informes y formatos reales de su empresa." },
        { title: "Practican en vivo", text: "Cada persona trabaja con información real de su área, sin datos sensibles." },
        { title: "Se llevan algo que funciona", text: "Todos terminan con una tarea de su área resuelta con IA, lista para usar." },
      ],
    },
    caseStudy: {
      eyebrow: "Caso de éxito",
      title: "Así capacitamos a un equipo de 28 personas en una empresa",
      subtitle: "Pasaron de la teoría a presentar 7 soluciones reales a problemas de su propio trabajo.",
      challengeLabel: "El reto",
      challenge:
        "Un equipo de 28 personas de distintas áreas, con niveles muy distintos de uso de IA, necesitaba pasar de la teoría a soluciones concretas.",
      solutionLabel: "Lo que hicimos",
      solution:
        "Un programa de 4 sesiones de 4 horas, con una comunidad privada de guías paso a paso y un entregable por sesión. Después de la primera sesión, ajustamos el programa según la encuesta al equipo: más pausas, revisiones en grupo y guías de instalación antes de empezar.",
      resultLabel: "El resultado",
      result:
        "En la presentación final, 7 grupos mostraron soluciones a problemas reales de su área. Lo que más valoraron: construir algo que funciona, en vivo.",
    },
    evidence: {
      title: "Lo que ya logran otras empresas que usan IA en su trabajo",
      cases: [
        {
          industry: "Servicios financieros",
          stat: "70 horas por semana",
          text: "Ahorradas en el equipo de analistas, con retorno de la inversión en IA en menos de 3 meses.",
          url: "https://claude.com/customers/ig-group",
        },
        {
          industry: "Software",
          stat: "~838 horas al mes",
          text: "Ahorradas (estimado) solo con 21 casos de uso en el área de Recursos Humanos.",
          url: "https://claude.com/customers/jamf",
        },
      ],
      linkLabel: "Ver caso",
      note: "Casos de clientes publicados por Anthropic en claude.com.",
    },
    plans: {
      title: "Tres opciones, según cuánto quiera avanzar su equipo",
      subtitle: "Cotizamos según el tamaño de su equipo. En el diagnóstico le damos un precio claro.",
      cta: "Agenda un diagnóstico",
      recommended: "Recomendado",
      includes: "Todos incluyen clases en vivo por internet, grabaciones, guías en nuestra comunidad y certificado.",
      list: [
        {
          name: "Esencial",
          tagline: "Para empezar con buen pie",
          features: [
            "1 sesión de 3 horas",
            "Cómo pedirle bien las cosas a la IA y qué herramienta elegir",
            "Su primer asistente a medida",
            "Trabajo con documentos, Excel y presentaciones",
          ],
          price: "Cotización según el tamaño del equipo",
        },
        {
          name: "Aplicado",
          tagline: "Para llevar la IA al trabajo diario",
          features: [
            "2 sesiones de 3 horas",
            "Todo lo del plan Esencial",
            "Un asistente a medida para cada área",
            "Conexión con su correo, calendario y otras herramientas",
            "Tareas que se hacen solas, sin que nadie las pida",
            "Cada persona termina con algo funcionando",
          ],
          price: "Cotización según el tamaño del equipo",
          recommended: true,
        },
        {
          name: "Transformación",
          tagline: "Para cambiar la forma de trabajar",
          features: [
            "4 sesiones de 3 horas",
            "Todo lo del plan Aplicado",
            "Asistentes más avanzados para cada área",
            "Revisión de proyectos y presentación final ante gerencia",
            "Opcional: equipos de asistentes y aplicaciones sin programar",
          ],
          price: "Cotización según el tamaño del equipo",
        },
      ],
      compareTitle: "Comparación rápida",
      compare: [
        { label: "Horas de clase en vivo", values: ["3 h", "6 h", "12 h"] },
        { label: "Asistentes a medida", values: ["Uno", "Por área", "Por área"] },
        { label: "Conexión con correo, calendario y otras herramientas", values: ["No", "Sí", "Sí"] },
        { label: "Cada persona termina con algo funcionando", values: ["No", "Sí", "Sí"] },
        { label: "Presentación final ante gerencia", values: ["No", "No", "Sí"] },
      ],
    },
    calc: {
      title: "Calcule cuánto tiempo y dinero ganaría su equipo",
      intro:
        "Es un cálculo de ejemplo para que se imagine el efecto. Cambie los números por los de su empresa: los valores que aparecen son solo un punto de partida, no un dato medido.",
      people: "Personas que usarían la IA en su equipo",
      hours: "Horas que ahorraría cada persona por semana",
      hoursHelp: "Ejemplo: si un informe de 3 horas pasa a 1 hora, son 2 horas menos.",
      cost: "Lo que le cuesta a su empresa una hora de trabajo (S/)",
      costHelp: "Sueldo más costos laborales entre las horas trabajadas. Use un promedio.",
      hoursLabel: "horas recuperadas al mes",
      moneyLabel: "de trabajo recuperado al mes (S/)",
      fteLabel: (f) => `Es como sumar ${f} persona(s) a tiempo completo al equipo.`,
      cta: "Quiero calcularlo con los números reales de mi empresa",
      note: "Cálculo: personas × horas por semana × 4 semanas = horas al mes. Horas × costo por hora = dinero. Una persona a tiempo completo equivale a 160 horas al mes. En el diagnóstico medimos los números reales de su equipo.",
    },
    leader: {
      title: "Quién dicta el programa",
      name: "Carmen Rosa Nepo",
      role: "Founder, Inspira Tech",
      bio: "Ayudo a equipos a pasar de usar la IA como buscador a delegarle trabajo real, con impacto medible.",
      credentialsTitle: "Credenciales",
      credentials: [
        "Co-lideró programas de capacitación en IA corporativa para vicepresidencias de un banco líder del Perú.",
        "Fractional Product Manager en Trust AI, estudio de IA y software que implementa soluciones para empresas en Estados Unidos.",
        "Product Manager en una startup de IA: diseña y lanza productos con IA todos los días.",
        "Doble grado Universidad del Pacífico y London School of Economics, primer puesto de su promoción.",
      ],
      linkedin: "LinkedIn",
    },
    faq: {
      title: "Preguntas frecuentes",
      items: [
        {
          q: "¿Tenemos que comprar licencias para empezar?",
          a: "No. Se puede empezar con las versiones gratuitas de las herramientas. Si su empresa quiere un plan de pago para el equipo, en el diagnóstico le ayudamos a elegir el más conveniente.",
        },
        {
          q: "¿Qué pasa con la información confidencial de mi empresa?",
          a: "Trabajamos con información real pero anonimizada, es decir, sin nombres ni datos sensibles. Los datos de los participantes se usan solo para el programa y se borran o anonimizan al terminar. Lo que se construya con información de su empresa es de su empresa.",
        },
        {
          q: "¿Y si en el equipo hay personas con niveles muy distintos?",
          a: "Antes de empezar, una encuesta mide el nivel de cada persona. Durante la clase hacemos pausas de revisión para que nadie se quede atrás, y cada ejercicio se aplica después al caso de cada participante.",
        },
        {
          q: "¿Las sesiones quedan grabadas?",
          a: "Sí. Todas las sesiones se graban y quedan disponibles, junto con guías paso a paso, en nuestra comunidad privada.",
        },
        {
          q: "¿Cómo se factura?",
          a: "Facturamos como empresa peruana (Inspira Tech Latam S.A.C.) con factura electrónica, y trabajamos con su orden de servicio.",
        },
        {
          q: "¿Cuánto dura?",
          a: "Desde 1 sesión de 3 horas (plan Esencial) hasta 4 sesiones de 3 horas (plan Transformación). Cuando confirman, les enviamos la encuesta en 48 horas y preparamos los ejemplos antes de la primera sesión.",
        },
        {
          q: "¿Se adapta al rubro de nuestra empresa?",
          a: "Sí. Preparamos los ejemplos y ejercicios con los documentos y formatos reales de su empresa y de su sector.",
        },
        {
          q: "¿Qué pasa si una sesión no se puede dictar?",
          a: "Si no la dictamos por un motivo de nuestra parte, la reprogramamos sin costo adicional.",
        },
      ],
    },
    form: {
      title: "Agende un diagnóstico gratuito para su equipo",
      subtitle: "En 20 minutos identificamos los 3 procesos donde la IA le ahorra más horas a su equipo, y le recomendamos el plan más adecuado.",
      urgency: "Tenemos cupos limitados cada mes. Reservamos las fechas por orden de confirmación.",
      fields: {
        name: "Nombre y apellido",
        company: "Empresa",
        role: "Cargo",
        email: "Correo de trabajo",
        size: "¿Cuántas personas quiere capacitar?",
        process: "¿Qué tarea le gustaría mejorar primero? (opcional)",
      },
      sizes: ["1 a 10", "11 a 25", "26 a 50", "51 a 100", "Más de 100"],
      submit: "Agendar mi diagnóstico",
      privacy: "Usamos sus datos solo para coordinar el diagnóstico.",
      done: "Se abrió su correo con los datos de la solicitud. Envíelo y le escribiremos para coordinar el diagnóstico.",
      required: "Complete los campos obligatorios.",
    },
  },
  en: {
    subject: "Free diagnostic for my team",
    docTitle: "Inspira Tech for companies - Hands-on AI training",
    navCta: "Book a diagnostic",
    hero: {
      tag: "For companies",
      title: "Your team already uses AI. Now, have them delegate real work to it.",
      subtitle:
        "We train your team with real exercises from their own work. Everyone finishes with a task from their area that already works with AI and that they can use the next day.",
      cta: "Book a free 20-minute diagnostic",
      note: "Live online classes · Recorded",
    },
    trust: {
      items: [
        { value: "+600", label: "people trained in AI, from more than 5 countries" },
        { value: "+3", label: "programs made to measure for companies" },
        { value: "+1,500", label: "people who applied to our programs" },
      ],
    },
    why: {
      title: "Turn your team's manual work into processes that run by themselves",
      subtitle: "Your company is already good at what it does. We train your team so repetitive tasks become AI processes that run almost on their own, freeing their time for what grows the business.",
      cards: [
        { title: "Your team gains hours", text: "The reports, summaries and spreadsheets that take hours today are done in minutes." },
        { title: "Used from day one", text: "They practice with cases from their own work, not textbook examples." },
        { title: "They become independent", text: "They learn to ask AI for tasks and to check that the result is right." },
      ],
    },
    beforeAfter: {
      eyebrow: "An example",
      title: "How a task almost every company has changes",
      subtitle: "Take the monthly management report: the document that summarizes the month's numbers so management can make decisions.",
      todayLabel: "How it is done today",
      withLabel: "How it is done with AI",
      today: [
        "Gather spreadsheets from several areas or branches by hand",
        "Build the charts one by one",
        "Write the conclusions and recommendations",
        "Prepare the presentation and fix versions",
      ],
      todayResult: "It takes several hours every month.",
      with: [
        "AI reads the month's spreadsheet",
        "It spots what matters and writes the conclusions",
        "It prepares the report and presentation with your branding",
        "It repeats by itself every month",
      ],
      withResult: "It takes minutes. A specialist only needs to review it.",
      note: "This is an example. In the diagnostic we measure how long it really takes in your team.",
    },
    areas: {
      title: "A useful example for every area of your company",
      subtitle: "We use your company's documents and formats, so what they learn can be used the next day.",
      deliverable: "What each person takes away",
      items: [
        {
          tab: "Operations",
          case: "Monthly management report: going from the indicators spreadsheet to the report and the presentation for management.",
          deliverable: "An assistant that prepares the report every month.",
        },
        {
          tab: "Finance",
          case: "Combining several spreadsheets, tracking supplier payments and preparing reports for management.",
          deliverable: "A process that gathers the information and a report that builds itself.",
        },
        {
          tab: "Sales",
          case: "Proposals, meeting notes and follow-up emails in your company's tone, connected to your email and calendar.",
          deliverable: "An assistant that drafts sales proposals.",
        },
        {
          tab: "Marketing",
          case: "Content calendar and campaign pieces in your brand's voice.",
          deliverable: "An assistant that knows your brand and how it speaks.",
        },
        {
          tab: "HR",
          case: "Job descriptions, welcome materials for new hires and answers to questions about internal policies.",
          deliverable: "An assistant loaded with your policies that answers the team's questions.",
        },
      ],
    },
    method: {
      title: "Learning by doing, with their own cases",
      steps: [
        { title: "We get to know your team", text: "A short survey tells us what tasks they do and how much they know about AI." },
        { title: "We prepare examples from your company", text: "We build the exercises with your company's real reports and formats." },
        { title: "They practice live", text: "Each person works with real information from their area, with no sensitive data." },
        { title: "They take away something that works", text: "Everyone finishes with a task from their area solved with AI, ready to use." },
      ],
    },
    caseStudy: {
      eyebrow: "Success story",
      title: "How we trained a team of 28 people at a company",
      subtitle: "They went from theory to presenting 7 real solutions to problems from their own work.",
      challengeLabel: "The challenge",
      challenge:
        "A team of 28 people from different areas, with very different levels of AI use, needed to go from theory to concrete solutions.",
      solutionLabel: "What we did",
      solution:
        "A program of 4 sessions of 4 hours, with a private community of step-by-step guides and one deliverable per session. After the first session, we adjusted the program based on the team's survey: more breaks, group check-ins and installation guides before starting.",
      resultLabel: "The result",
      result:
        "In the final presentation, 7 groups showed solutions to real problems from their areas. What they valued most: building something that works, live.",
    },
    evidence: {
      title: "What other companies already achieve using AI in their work",
      cases: [
        {
          industry: "Financial services",
          stat: "70 hours per week",
          text: "Saved across the analyst team, with a return on the AI investment in under 3 months.",
          url: "https://claude.com/customers/ig-group",
        },
        {
          industry: "Software",
          stat: "~838 hours per month",
          text: "Saved (estimated) with just 21 use cases in the Human Resources area.",
          url: "https://claude.com/customers/jamf",
        },
      ],
      linkLabel: "See case",
      note: "Customer stories published by Anthropic at claude.com.",
    },
    plans: {
      title: "Three options, depending on how far your team wants to go",
      subtitle: "We quote according to your team's size. In the diagnostic we give you a clear price.",
      cta: "Book a diagnostic",
      recommended: "Recommended",
      includes: "All include live online classes, recordings, guides in our community and a certificate.",
      list: [
        {
          name: "Essential",
          tagline: "To get off to a good start",
          features: [
            "1 session of 3 hours",
            "How to ask AI for things properly and which tool to choose",
            "Their first custom assistant",
            "Working with documents, spreadsheets and presentations",
          ],
          price: "Quote based on team size",
        },
        {
          name: "Applied",
          tagline: "To bring AI into daily work",
          features: [
            "2 sessions of 3 hours",
            "Everything in the Essential plan",
            "A custom assistant for each area",
            "Connection to your email, calendar and other tools",
            "Tasks that run by themselves, without anyone asking",
            "Everyone finishes with something working",
          ],
          price: "Quote based on team size",
          recommended: true,
        },
        {
          name: "Transformation",
          tagline: "To change the way you work",
          features: [
            "4 sessions of 3 hours",
            "Everything in the Applied plan",
            "More advanced assistants for each area",
            "Project review and a final presentation for management",
            "Optional: teams of assistants and apps without coding",
          ],
          price: "Quote based on team size",
        },
      ],
      compareTitle: "Quick comparison",
      compare: [
        { label: "Hours of live class", values: ["3 h", "6 h", "12 h"] },
        { label: "Custom assistants", values: ["One", "By area", "By area"] },
        { label: "Connection to email, calendar and other tools", values: ["No", "Yes", "Yes"] },
        { label: "Everyone finishes with something working", values: ["No", "Yes", "Yes"] },
        { label: "Final presentation for management", values: ["No", "No", "Yes"] },
      ],
    },
    calc: {
      title: "Calculate how much time and money your team would gain",
      intro:
        "This is an example calculation to help you picture the effect. Change the numbers to your company's: the values shown are just a starting point, not measured data.",
      people: "People on your team who would use AI",
      hours: "Hours each person would save per week",
      hoursHelp: "Example: if a 3-hour report becomes 1 hour, that is 2 hours less.",
      cost: "What an hour of work costs your company (S/)",
      costHelp: "Salary plus labor costs divided by hours worked. Use an average.",
      hoursLabel: "hours recovered per month",
      moneyLabel: "of work recovered per month (S/)",
      fteLabel: (f) => `That is like adding ${f} full-time person(s) to the team.`,
      cta: "I want to calculate it with my company's real numbers",
      note: "Calculation: people × hours per week × 4 weeks = hours per month. Hours × cost per hour = money. One full-time person equals 160 hours a month. In the diagnostic we measure your team's real numbers.",
    },
    leader: {
      title: "Who teaches the program",
      name: "Carmen Rosa Nepo",
      role: "Founder of Inspira Tech",
      bio: "I help teams stop using AI only to look things up and start handing it real work, with results that can be measured.",
      credentialsTitle: "Experience",
      credentials: [
        "Co-led AI training for vice presidencies at a leading bank in Peru.",
        "Freelance Product Manager at Trust AI, an AI and software studio that builds solutions for companies in the United States.",
        "Product Manager at an AI startup: designs and launches AI products every day.",
        "Dual degree from Universidad del Pacífico and the London School of Economics, first in her class.",
      ],
      linkedin: "See LinkedIn",
    },
    faq: {
      title: "Frequently asked questions",
      items: [
        {
          q: "Do we have to buy licenses to get started?",
          a: "No. You can start with the free versions of the tools. If your company wants a paid plan for the team, in the diagnostic we help you pick the most convenient one.",
        },
        {
          q: "What happens with my company's confidential information?",
          a: "We work with real but anonymized information, meaning no names or sensitive data. Participants' data is used only for the program and is deleted or anonymized when it ends. Whatever is built with your company's information belongs to your company.",
        },
        {
          q: "What if the team has people at very different levels?",
          a: "Before starting, a survey measures each person's level. During class we do review breaks so nobody is left behind, and each exercise is then applied to each participant's own case.",
        },
        {
          q: "Are the sessions recorded?",
          a: "Yes. All sessions are recorded and available, together with step-by-step guides, in our private community.",
        },
        {
          q: "How do you invoice?",
          a: "We invoice as a Peruvian company (Inspira Tech Latam S.A.C.) with an electronic invoice, and we work with your service order.",
        },
        {
          q: "How long does it last?",
          a: "From 1 session of 3 hours (Essential plan) to 4 sessions of 3 hours (Transformation plan). Once you confirm, we send the survey within 48 hours and prepare the examples before the first session.",
        },
        {
          q: "Does it adapt to our industry?",
          a: "Yes. We prepare the examples and exercises with the real documents and formats of your company and your sector.",
        },
        {
          q: "What if a session cannot be held?",
          a: "If we cannot hold it for a reason on our side, we reschedule it at no additional cost.",
        },
      ],
    },
    form: {
      title: "Book a free diagnostic for your team",
      subtitle: "In 20 minutes we identify the 3 processes where AI saves your team the most hours, and recommend the most suitable plan.",
      urgency: "We have limited slots each month. We reserve dates in order of confirmation.",
      fields: {
        name: "Full name",
        company: "Company",
        role: "Job title",
        email: "Work email",
        size: "How many people do you want to train?",
        process: "Which task would you like to improve first? (optional)",
      },
      sizes: ["1 to 10", "11 to 25", "26 to 50", "51 to 100", "More than 100"],
      submit: "Book my diagnostic",
      privacy: "We only use your data to coordinate the diagnostic.",
      done: "Your email app opened with the request details. Send it and we will write back to schedule the diagnostic.",
      required: "Please fill in the required fields.",
    },
  },
};
