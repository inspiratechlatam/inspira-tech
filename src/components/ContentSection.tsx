
import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Target, Globe, Sparkles, PresentationIcon, Award, Zap, Bot, Clapperboard } from "lucide-react";
import { firstClassLabel, program, sessionDates } from "@/config/program";
import SectionHeading from "./SectionHeading";

const ContentSection = () => {
  const dates = sessionDates();
  const weeks = [
    {
      id: "week1",
      icon: <Target className="h-6 w-6 text-white" />,
      title: "Sesión 1: Bienvenida, fundamentos de producto digital y tu negocio con Claude",
      date: dates[0],
      description: "Entiende cómo se crea un producto digital y cómo el no-code y la IA cambian las reglas del juego. Configuras Claude desde cero y lo usas como tu socio de negocio: plan de negocio, skills y configuración básica.",
      activity: "Plan de negocio de tu proyecto armado con Claude y tu cuenta lista para trabajar con skills."
    },
    {
      id: "week2",
      icon: <Bot className="h-6 w-6 text-white" />,
      title: "Sesión 2: Claude aplicado: Cowork, Claude Design, extensión de Chrome y MCPs",
      date: dates[1],
      description: "Pasa de chatear con la IA a ponerla a trabajar por ti. Delega tareas con Cowork, diseña con Claude Design, automatiza tu navegador con la extensión de Chrome y conecta Claude a tus herramientas con MCPs.",
      activity: "Un flujo de trabajo real de tu proyecto resuelto con Claude y tus herramientas conectadas."
    },
    {
      id: "week3",
      icon: <Globe className="h-6 w-6 text-white" />,
      title: "Sesión 3: Intro a no-code con Lovable + Supabase: ¡arma tu landing page!",
      date: dates[2],
      description: "Construye una landing page profesional sin programar. Aprende a diseñar propuestas de valor atractivas, formularios efectivos y a conectarlos con una base de datos.",
      activity: "Landing page publicada con propuesta de valor, formularios y conexión a Supabase."
    },
    {
      id: "week4",
      icon: <Sparkles className="h-6 w-6 text-white" />,
      title: "Sesión 4: Construye un prototipo de app web funcional en Lovable",
      date: dates[3],
      description: "Construye tu primer MVP con metodologías ágiles. Aprende a priorizar funcionalidades, crear user journeys y desarrollar productos digitales de forma iterativa.",
      activity: "Mini PRD, user journey y prototipo funcional de tu app web."
    },
    {
      id: "week5",
      icon: <PresentationIcon className="h-6 w-6 text-white" />,
      title: "Sesión 5: Learning shot, feedback y tu pitch",
      date: dates[4],
      description: "Presentas tu avance y recibes feedback claro de mentores y compañeros para afinar tu landing, tu MVP y tu propuesta de valor. Además preparas el pitch de tu proyecto.",
      activity: "Pitch de tu proyecto y mini roadmap de mejoras con prioridades claras."
    },
    {
      id: "week6",
      icon: <Zap className="h-6 w-6 text-white" />,
      title: "Sesión 6: Automatizaciones con n8n: ¡automatiza como un pro!",
      date: dates[5],
      description: "Descubre el poder de n8n para automatizar procesos sin escribir código. Creas flujos que conectan formularios, correos, hojas de cálculo, WhatsApp y APIs.",
      activity: "Flujo automatizado: formulario → base de datos → correo o WhatsApp automático."
    },
    {
      id: "week7",
      icon: <Clapperboard className="h-6 w-6 text-white" />,
      title: "Sesión 7: Edición de videos con Claude",
      date: dates[6],
      description: "Crea contenido en video para mostrar y vender tu proyecto. Usas Claude para editar tus videos: cortes, subtítulos y formatos para redes, sin ser editor profesional.",
      activity: "Video de tu proyecto editado con Claude, listo para publicar en redes."
    },
    {
      id: "week8",
      icon: <Award className="h-6 w-6 text-white" />,
      title: "Sesión 8: Inspira Tech Demo Day: ¡conectemos e inspiremos!",
      date: dates[7],
      description: "Presenta tu proyecto ante jurados expertos del ecosistema tech. Los mejores proyectos compiten en formato pitch, con feedback profesional y networking.",
      activity: "Presentación final de tu proyecto y networking con la comunidad tech."
    }
  ];


  return (
    <section id="contenido" className="py-14 md:py-20 px-4 bg-gray-50">
      <div className="container mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Contenido"
          title={
            <>
              Lo que aprenderás en <span className="text-inspira-purple">{program.sessions} semanas</span>
            </>
          }
          subtitle="De la idea a tu producto: usas IA con Claude, construyes sin programar y automatizas tu trabajo. Cada semana sales con algo hecho."
          className="mb-6"
        />

        <div className="mb-10 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-inspira-darkBlue sm:flex-row sm:gap-4">
          <span className="rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-gray-100">
            📅 Inicio: {firstClassLabel()}
          </span>
          <span className="rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-gray-100">
            ⏳ 1 sesión en vivo de 2 horas por semana
          </span>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-4">
          {weeks.map((week, index) => (
            <AccordionItem 
              key={week.id} 
              value={week.id}
              className="border rounded-xl overflow-hidden shadow-sm bg-white hover:shadow-md transition-all duration-300"
            >
              <AccordionTrigger className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-inspira-blue to-inspira-purple text-white rounded-full h-10 w-10 flex items-center justify-center flex-shrink-0">
                    {week.icon}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">{week.title}</div>
                    <div className="text-sm text-gray-500">{week.date}</div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <div className="ml-14">
                  <p className="mb-3">{week.description}</p>
                  <div className="bg-gray-50 p-3 rounded-md mt-2">
                    <p className="flex items-center gap-2">
                      <span className="text-inspira-turquoise font-bold">✅</span>
                      <span>Actividad: {week.activity}</span>
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default ContentSection;
