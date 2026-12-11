import React from "react";

const reasons = [
  {
    title: "Proyectos prácticos desde el día uno",
    text: "Cada semana sales con algo hecho: tu landing, tu app, tus automatizaciones y un portafolio que puedes mostrar. Cierras con un Demo Day.",
  },
  {
    title: "Mentores activos en la industria",
    text: "Aprendes con profesionales que trabajan hoy en el ecosistema tech y te dan feedback real sobre tu proyecto.",
  },
  {
    title: "Un stack moderno y aplicado",
    text: "Claude, Lovable, Supabase y n8n: las herramientas que están moviendo el mercado hoy, sin necesidad de programar.",
  },
  {
    title: "Una comunidad que te acompaña",
    text: "Entras a nuestra comunidad exclusiva: meetups, novedades, networking y gente de toda LATAM construyendo contigo.",
  },
];

const PorQue = () => (
  <section id="porque-unirse" className="bg-gray-50 px-4 py-10 md:py-14">
    <div className="container mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-inspira-purple">Lo que consigues</p>
      <h2 className="mt-4 text-4xl font-extrabold leading-tight text-inspira-darkBlue md:text-6xl">
        Entras con una idea.{" "}
        <span className="text-inspira-purple">Sales con un producto.</span>
      </h2>
      <div className="mt-10 border-t border-gray-200" />

      <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {reasons.map(({ title, text }, index) => (
          <li key={title} className="flex gap-5 border-l border-gray-200 pl-5">
            <span className="font-montserrat text-4xl font-extrabold text-inspira-purple">{index + 1}</span>
            <div>
              <h3 className="text-lg font-semibold text-inspira-darkBlue">{title}</h3>
              <p className="mt-2 text-gray-600">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default PorQue;
