import React, { useEffect } from "react";
import { BrainCircuit, Building2, Clapperboard, GraduationCap, Rocket, Target, Users, Workflow } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { CONTACT_EMAIL } from "@/config/program";

/**
 * Página para empresas e instituciones. Está oculta: no aparece en el menú
 * y se pide a los buscadores que no la indexen. Se comparte solo por link.
 */

const contactHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Capacitación para mi empresa")}`;

const benefits = [
  {
    icon: Target,
    title: "Hecha a la medida",
    text: "Partimos de lo que tu equipo necesita hoy y armamos el contenido, la duración y el nivel según sus objetivos.",
  },
  {
    icon: Rocket,
    title: "Productividad desde la primera sesión",
    text: "Tu equipo aplica lo aprendido en sus tareas reales: menos trabajo manual y más tiempo para lo que importa.",
  },
  {
    icon: Users,
    title: "100% práctica y en vivo",
    text: "Sesiones en vivo, en el formato que mejor le funcione a tu equipo, guiadas por mentores que trabajan en el ecosistema tech de LATAM.",
  },
];

const topics = [
  { icon: BrainCircuit, title: "IA aplicada con Claude", text: "Asistentes, Cowork, Claude Design y MCPs para el día a día." },
  { icon: Workflow, title: "Automatizaciones con n8n", text: "Flujos que conectan correos, hojas de cálculo, WhatsApp y APIs." },
  { icon: Rocket, title: "No-code con Lovable", text: "Landing pages, prototipos y herramientas internas sin programar." },
  { icon: Clapperboard, title: "Contenido con IA", text: "Edición de videos y piezas para comunicar mejor, con Claude." },
];

const cases = [
  { name: "UDEP", detail: "Universidad de Piura" },
  { name: "UCAL", detail: "Universidad de Ciencias y Artes de América Latina" },
];

const steps = [
  { title: "Conversamos", text: "Nos cuentas qué busca tu empresa y cómo trabaja tu equipo." },
  { title: "Diseñamos", text: "Te proponemos un programa a la medida, con temas, fechas y formato." },
  { title: "Capacitamos", text: "Llevamos las sesiones en vivo y acompañamos a tu equipo a aplicarlo." },
];

const Empresas = () => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Inspira Tech para empresas - Capacitaciones en IA y no-code";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="bg-gradient-to-br from-[#040535] to-[#4740ff] px-4 pb-24 pt-32 md:pb-28 md:pt-40">
        <div className="container mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20">
            <Building2 className="h-4 w-4 text-inspira-turquoise" aria-hidden="true" />
            Para empresas e instituciones
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            Capacitaciones en IA y no-code{" "}
            <span className="bg-gradient-to-r from-inspira-turquoise to-inspira-green bg-clip-text text-transparent">
              a la medida de tu empresa
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 md:text-xl">
            Diseñamos capacitaciones personalizadas, acordes a lo que tu empresa está buscando, para que tu equipo
            trabaje con inteligencia artificial, automatice tareas y sea más productivo.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a href={contactHref} className="btn-primary px-10 py-4 text-center text-base shadow-lg shadow-inspira-turquoise/30">
              Solicita una propuesta
            </a>
            <a
              href="#casos"
              className="rounded-full px-6 py-3 text-center font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10"
            >
              Ver casos de éxito
            </a>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 md:py-20">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Por qué Inspira Tech"
            title="Formación que tu equipo usa al día siguiente"
            subtitle="No damos charlas genéricas: cada capacitación se construye alrededor de los procesos y retos reales de tu organización."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => (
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
            eyebrow="Temas"
            title="Lo que podemos trabajar con tu equipo"
            subtitle="Elegimos juntos los temas y el nivel según tu equipo, desde cero hasta casos avanzados."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {topics.map(({ icon: Icon, title, text }) => (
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
            eyebrow="Casos de éxito"
            title="Ya confían en nosotros"
            subtitle="Hemos llevado nuestras capacitaciones a instituciones que apuestan por la formación digital."
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {cases.map(({ name, detail }) => (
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
          <SectionHeading tone="light" eyebrow="Cómo trabajamos" title="Tu capacitación en 3 pasos" />
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map(({ title, text }, index) => (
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
              Solicita una propuesta
            </a>
            <p className="mt-4 text-sm text-white/80">
              O escríbenos a{" "}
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
