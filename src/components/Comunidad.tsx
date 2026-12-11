import React from "react";
import Marquee from "./Marquee";
import { communityPhotos } from "@/config/socialProof";

/** Galería de fotos de la comunidad: se desliza sola y en bucle. */
const Comunidad = () => (
  <section id="comunidad" className="bg-white py-12 md:py-16">
    <div className="container mx-auto max-w-4xl px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-inspira-purple">Comunidad viva</p>
      <h2 className="mt-3 text-2xl font-extrabold leading-tight text-inspira-darkBlue md:text-4xl">
        Así se vive Inspira Tech: <span className="text-inspira-purple">virtual y presencial</span>
      </h2>
      <div className="mt-6 flex justify-center gap-10 md:gap-16">
        {[
          ["+600", "personas han pasado por el programa"],
          ["+5", "países distintos"],
        ].map(([n, label]) => (
          <div key={label}>
            <p className="font-montserrat text-3xl font-extrabold text-inspira-purple md:text-4xl">{n}</p>
            <p className="mt-1 max-w-[10rem] text-xs text-gray-600 md:text-sm">{label}</p>
          </div>
        ))}
      </div>
    </div>

    <Marquee duration={45} className="mt-8">
      {communityPhotos.map((photo) => (
        <img
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          draggable={false}
          className="h-44 w-auto max-w-none select-none rounded-2xl object-cover ring-1 ring-black/5 shadow-md md:h-56"
        />
      ))}
    </Marquee>
  </section>
);

export default Comunidad;
