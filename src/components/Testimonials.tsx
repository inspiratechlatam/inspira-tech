import React from "react";
import Marquee from "./Marquee";
import SectionHeading from "./SectionHeading";
import { writtenTestimonials } from "@/config/socialProof";

const Testimonials = () => (
  <section id="testimonios" className="bg-white py-12 md:py-16">
    <div className="container mx-auto max-w-4xl px-4">
      <SectionHeading
        eyebrow="Testimonios"
        title="Lo que dicen quienes ya lo vivieron"
        subtitle="Personas que llegaron con una idea y salieron con un producto digital real, construido sin programar."
        className="mb-8"
      />
    </div>

    <Marquee duration={70} className="py-6">
      {writtenTestimonials.map((t) => (
        <figure
          key={t.author}
          className="flex w-[300px] shrink-0 flex-col rounded-3xl bg-gray-50 p-5 shadow-md ring-1 ring-gray-200 sm:w-[340px]"
        >
          <div className="mb-3 flex items-center gap-3">
            {t.avatar ? (
              <img
                src={t.avatar}
                alt={t.author}
                loading="lazy"
                draggable={false}
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-inspira-turquoise"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-inspira-blue to-inspira-purple font-bold text-white">
                {t.author.charAt(0)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-inspira-darkBlue">{t.author}</p>
              <p className="text-xs text-gray-500">{t.cohort}</p>
            </div>
          </div>

          {t.quote ? (
            <blockquote className="flex-1 text-sm text-gray-700">“{t.quote}”</blockquote>
          ) : (
            <p className="flex-1 text-sm text-gray-700">{t.description}</p>
          )}

          {t.productImage && (
            <img
              src={t.productImage}
              alt={t.productImageAlt ?? ""}
              loading="lazy"
              draggable={false}
              className="mt-4 h-28 w-full rounded-xl object-cover object-top ring-1 ring-black/5"
            />
          )}
          {t.product && (
            <p className="mt-3 self-start rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-semibold text-inspira-purple">
              {t.product}
            </p>
          )}
        </figure>
      ))}
    </Marquee>
  </section>
);

export default Testimonials;
