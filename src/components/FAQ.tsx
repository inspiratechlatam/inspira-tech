import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { track } from "@/lib/analytics";
import SectionHeading from "./SectionHeading";
import {
  firstClassLabel,
  paymentsCloseLabel,
  paymentsOpenLabel,
  program,
} from "@/config/program";

const FAQ = () => {
  const faqs = [
    {
      question: "¿Cuándo empieza el siguiente programa?",
      answer: `La ${program.cohort} inicia el ${firstClassLabel().toLowerCase()} de 2027 y dura ${program.sessions} semanas, con una sesión en vivo cada sábado. Al final cerramos con el Demo Day, donde presentas tu proyecto ante la comunidad y jurados del ecosistema tech. Antes de empezar te compartiremos el calendario completo por la comunidad y por correo.`,
    },
    {
      question: "¿Necesito saber programar?",
      answer: "No. El programa está pensado para personas sin background técnico. Vas a construir tu landing, tu app y tus automatizaciones con herramientas no-code e inteligencia artificial, guiado paso a paso por los mentores. Solo necesitas una computadora, conexión a internet y muchas ganas de aprender.",
    },
    {
      question: "¿Cuánto tiempo requiere?",
      answer: "Una sesión en vivo de 2 horas por semana, los sábados. Además, te recomendamos reservar entre 2 y 3 horas a la semana para avanzar con los entregables de tu proyecto. Es un ritmo pensado para que puedas combinarlo con tu trabajo o tus estudios.",
    },
    {
      question: "¿Necesito pagar Claude u otras herramientas?",
      answer: "No necesitas pagar nada extra para empezar: puedes seguir las primeras sesiones con las cuentas gratuitas de Claude, Lovable, Supabase y n8n. Algunas funciones avanzadas de Claude solo están en sus planes de pago. Te avisaremos con anticipación qué sesiones las usan para que decidas si te conviene activar un plan. La inscripción no incluye planes de pago de estas herramientas.",
    },
    {
      question: "¿Qué voy a tener al terminar?",
      answer: "Terminas con un proyecto real: tu plan de negocio, una landing publicada, un prototipo de app web, automatizaciones funcionando, un video para mostrar tu idea y tu pitch. Además recibes tu diploma y te quedas con una comunidad de personas que están construyendo como tú.",
    },
    {
      question: "¿Tiene costo?",
      answer: `Sí. La inscripción es de S/${program.price.pen} en Perú o US$${program.price.usd} desde otros países, en un solo pago. Incluye las ${program.sessions} sesiones en vivo, el acceso al curso y a la comunidad en Skool, la comunidad exclusiva de WhatsApp, el feedback de mentores, el Demo Day y tu diploma. Este aporte nos ayuda a cubrir los costos del programa y mantener la calidad de la experiencia.`,
    },
    {
      question: "¿Hasta cuándo puedo inscribirme?",
      answer: `Las inscripciones abren el ${paymentsOpenLabel().toLowerCase()} y cierran el ${paymentsCloseLabel().toLowerCase()}, o antes si se completan los cupos. Si te inscribes después, pasarás a la siguiente cohorte, prevista para ${program.nextCohortLabel}.`,
    },
    {
      question: "¿Hay reembolsos?",
      answer: `Solo en casos extremos y justificados que te impidan asistir al programa. Debes solicitarlo por escrito dentro de los ${program.refund.requestDaysAfterPayment} días posteriores a tu pago y antes de la primera clase, con tu justificación y sustento. Una vez iniciado el programa no hay devoluciones. Revisa los detalles en los términos y condiciones.`,
    },
  ];

  return (
    <section id="faq" className="py-14 md:py-20 px-4 bg-gray-50">
      <div className="container mx-auto max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Preguntas frecuentes" />

        <Accordion
          type="single"
          collapsible
          className="w-full"
          onValueChange={(value) => {
            if (!value) return;
            const index = Number(value.replace("item-", ""));
            track("FAQ Opened", { question: faqs[index]?.question });
          }}
        >
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="mb-3 rounded-2xl border border-gray-200 bg-white px-5 data-[state=open]:bg-white data-[state=open]:shadow-md"
            >
              <AccordionTrigger className="py-4 text-left font-semibold">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-gray-600">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
