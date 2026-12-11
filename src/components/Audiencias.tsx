import React from "react";
import { Briefcase, Rocket } from "lucide-react";

const blocks = [
  {
    icon: Briefcase,
    tag: "Para tu carrera",
    title: "Sé el perfil digital que las empresas buscan",
    text: "Usa la IA para ser mucho más productivo en tu trabajo, automatiza tareas y arma un portafolio con proyectos reales que puedas mostrar en entrevistas y en LinkedIn.",
  },
  {
    icon: Rocket,
    tag: "Para tu emprendimiento",
    title: "Potencia tu emprendimiento con IA y no-code",
    text: "Convierte tu idea en un producto real, valídala más rápido y lánzala sin depender de un equipo de programadores ni de grandes inversiones.",
  },
];

const Audiencias = () => (
  <section className="bg-white px-4 py-12 md:py-16">
    <div className="container mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
      {blocks.map(({ icon: Icon, tag, title, text }) => (
        <div key={tag} className="rounded-3xl bg-gray-50 p-6 ring-1 ring-gray-200 md:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-inspira-purple">
            <Icon className="h-4 w-4" aria-hidden="true" />
            {tag}
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-inspira-darkBlue md:text-2xl">{title}</h2>
          <p className="mt-3 text-gray-600">{text}</p>
        </div>
      ))}
    </div>
  </section>
);

export default Audiencias;
