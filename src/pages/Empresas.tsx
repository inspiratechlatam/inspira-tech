import React, { useEffect, useState } from "react";
import { BrainCircuit, Building2, Clapperboard, GraduationCap, Rocket, Target, Users, Workflow } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { CONTACT_EMAIL } from "@/config/program";

/**
 * Página para empresas e instituciones. Está oculta: no aparece en el menú
 * y se pide a los buscadores que no la indexen. Se comparte solo por link.
 */

type Lang = "es" | "en";

const content = {
  es: {
    subject: "Capacitación para mi empresa",
    docTitle: "Inspira Tech para empresas - Capacitaciones en IA y no-code",
    badge: "Para empresas e instituciones",
    h1a: "Capacitaciones en IA y no-code",
    h1b: "a la medida de tu empresa",
    lead: "Diseñamos capacitaciones personalizadas, acordes a lo que tu empresa está buscando, para que tu equipo trabaje con inteligencia artificial, automatice tareas y sea más productivo.",
    cta: "Solicita una propuesta",
    ctaCases: "Ver casos de éxito",
    whyEyebrow: "Por qué Inspira Tech",
    whyTitle: "Formación que tu equipo usa al día siguiente",
    whySub: "No damos charlas genéricas: cada capacitación se construye alrededor de los procesos y retos reales de tu organización.",
    benefits: [
      { icon: Target, title: "Hecha a la medida", text: "Partimos de lo que tu equipo necesita hoy y armamos el contenido, la duración y el nivel según sus objetivos." },
      { icon: Rocket, title: "Productividad desde la primera sesión", text: "Tu equipo aplica lo aprendido en sus tareas reales: menos trabajo manual y más tiempo para lo que importa." },
      { icon: Users, title: "100% práctica y en vivo", text: "Sesiones en vivo, en el formato que mejor le funcione a tu equipo, guiadas por mentores que trabajan en el ecosistema tech de LATAM." },
    ],
    topicsEyebrow: "Temas",
    topicsTitle: "Lo que podemos trabajar con tu equipo",
    topicsSub: "Elegimos juntos los temas y el nivel según tu equipo, desde cero hasta casos avanzados.",
    topics: [
      { icon: BrainCircuit, title: "IA aplicada con Claude", text: "Asistentes, Cowork, Claude Design y MCPs para el día a día." },
      { icon: Workflow, title: "Automatizaciones con n8n", text: "Flujos que conectan correos, hojas de cálculo, WhatsApp y APIs." },
      { icon: Rocket, title: "No-code con Lovable", text: "Landing pages, prototipos y herramientas internas sin programar." },
      { icon: Clapperboard, title: "Contenido con IA", text: "Edición de videos y piezas para comunicar mejor, con Claude." },
    ],
    casesEyebrow: "Casos de éxito",
    casesTitle: "Ya confían en nosotros",
    casesSub: "Hemos llevado nuestras capacitaciones a instituciones que apuestan por la formación digital.",
    cases: [
      { name: "UDEP", detail: "Universidad de Piura" },
      { name: "UCAL", detail: "Universidad de Ciencias y Artes de América Latina" },
    ],
    stepsEyebrow: "Cómo trabajamos",
    stepsTitle: "Tu capacitación en 3 pasos",
    steps: [
      { title: "Conversamos", text: "Nos cuentas qué busca tu empresa y cómo trabaja tu equipo." },
      { title: "Diseñamos", text: "Te proponemos un programa a la medida, con temas, fechas y formato." },
      { title: "Capacitamos", text: "Llevamos las sesiones en vivo y acompañamos a tu equipo a aplicarlo." },
    ],
    orWrite: "O escríbenos a",
  },
  en: {
    subject: "Training for my company",
    docTitle: "Inspira Tech for companies - AI and no-code training",
    badge: "For companies and institutions",
    h1a: "AI and no-code training",
    h1b: "tailored to your company",
    lead: "We design custom training programs around what your company needs, so your team can work with artificial intelligence, automate tasks and be more productive.",
    cta: "Request a proposal",
    ctaCases: "See success stories",
    whyEyebrow: "Why Inspira Tech",
    whyTitle: "Training your team uses the very next day",
    whySub: "No generic talks: every training is built around the real processes and challenges of your organization.",
    benefits: [
      { icon: Target, title: "Tailor-made", text: "We start from what your team needs today and shape the content, length and level around your goals." },
      { icon: Rocket, title: "Productivity from the first session", text: "Your team applies what they learn to their real tasks: less manual work and more time for what matters." },
      { icon: Users, title: "100% hands-on and live", text: "Live sessions in the format that works best for your team, led by mentors who work in the LATAM tech ecosystem." },
    ],
    topicsEyebrow: "Topics",
    topicsTitle: "What we can work on with your team",
    topicsSub: "We choose the topics and level together, from beginner to advanced use cases.",
    topics: [
      { icon: BrainCircuit, title: "Applied AI with Claude", text: "Assistants, Cowork, Claude Design and MCPs for everyday work." },
      { icon: Workflow, title: "Automations with n8n", text: "Workflows that connect email, spreadsheets, WhatsApp and APIs." },
      { icon: Rocket, title: "No-code with Lovable", text: "Landing pages, prototypes and internal tools without coding." },
      { icon: Clapperboard, title: "Content with AI", text: "Video editing and assets to communicate better, with Claude." },
    ],
    casesEyebrow: "Success stories",
    casesTitle: "They already trust us",
    casesSub: "We have brought our training programs to institutions that bet on digital education.",
    cases: [
      { name: "UDEP", detail: "Universidad de Piura" },
      { name: "UCAL", detail: "Universidad de Ciencias y Artes de América Latina" },
    ],
    stepsEyebrow: "How we work",
    stepsTitle: "Your training in 3 steps",
    steps: [
      { title: "We talk", text: "You tell us what your company is looking for and how your team works." },
      { title: "We design", text: "We propose a tailor-made program with topics, dates and format." },
      { title: "We train", text: "We run the live sessions and support your team as they put it into practice." },
    ],
    orWrite: "Or write to us at",
  },
} as const;

const initialLang = (): Lang => {
  const q = new URLSearchParams(window.location.search).get("lang");
  if (q === "en" || q === "es") return q;
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "es";
};

const Empresas = () => {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = content[lang];
  const contactHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.subject)}`;

  useEffect(() => {
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = "es";
    };
  }, [lang]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t.docTitle;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, [t.docTitle]);

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="bg-gradient-to-br from-[#040535] to-[#4740ff] px-4 pb-24 pt-32 md:pb-28 md:pt-40">
        <div className="container mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20">
            <Building2 className="h-4 w-4 text-inspira-turquoise" aria-hidden="true" />
            {t.badge}
          </span>
          <div className="mt-4 flex justify-center gap-1" role="group" aria-label="Idioma / Language">
            {(["es", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider transition ${
                  lang === l ? "bg-white text-inspira-darkBlue" : "text-white/80 ring-1 ring-white/30 hover:bg-white/10"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            {t.h1a}{" "}
            <span className="bg-gradient-to-r from-inspira-turquoise to-inspira-green bg-clip-text text-transparent">
              {t.h1b}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 md:text-xl">
            {t.lead}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href={contactHref} className="btn-primary px-10 py-4 text-center text-base shadow-lg shadow-inspira-turquoise/30">
              {t.cta}
            </a>
            <a
              href="#casos"
              className="rounded-full px-6 py-3 text-center font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10"
            >
              {t.ctaCases}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 md:py-20">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading
            eyebrow={t.whyEyebrow}
            title={t.whyTitle}
            subtitle={t.whySub}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {t.benefits.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card-hover rounded-2xl bg-white p-7 shadow-sm ring-1 ring-gray-100">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-inspira-purple to-inspira-blue">
                  <Icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-inspira-darkBlue">{title}</h3>
                <p className="text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 px-4 py-14 md:py-20">
        <div className="container mx-auto max-w-5xl">
          <SectionHeading
            eyebrow={t.topicsEyebrow}
            title={t.topicsTitle}
            subtitle={t.topicsSub}
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {t.topics.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-inspira-turquoise to-inspira-teal text-white">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold text-inspira-darkBlue">{title}</p>
                  <p className="mt-1 text-gray-600">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="casos" className="bg-white px-4 py-14 md:py-20">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            eyebrow={t.casesEyebrow}
            title={t.casesTitle}
            subtitle={t.casesSub}
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {t.cases.map(({ name, detail }) => (
              <div
                key={name}
                className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white p-7 ring-1 ring-gray-200"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-inspira-darkBlue text-white">
                  <GraduationCap className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-montserrat text-2xl font-extrabold text-inspira-darkBlue">{name}</p>
                  <p className="text-sm text-gray-600">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-inspira-darkBlue to-[#0f3994] px-4 py-14 md:py-20">
        <div className="container mx-auto max-w-5xl">
          <SectionHeading tone="light" eyebrow={t.stepsEyebrow} title={t.stepsTitle} />
          <ol className="grid gap-6 md:grid-cols-3">
            {t.steps.map(({ title, text }, index) => (
              <li key={title} className="rounded-2xl bg-white/10 p-7 ring-1 ring-white/15">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-inspira-turquoise font-bold text-inspira-darkBlue">
                  {index + 1}
                </span>
                <p className="mt-4 text-xl font-bold text-white">{title}</p>
                <p className="mt-2 text-white/80">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <a href={contactHref} className="btn-primary inline-block px-10 py-4 text-base">
              {t.cta}
            </a>
            <p className="mt-4 text-sm text-white/80">
              {t.orWrite}{" "}
              <a href={contactHref} className="font-semibold text-inspira-turquoise">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Empresas;
