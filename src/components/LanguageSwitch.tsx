import React from "react";
import { cn } from "@/lib/utils";

export type Lang = "es" | "en";

type Props = {
  lang: Lang;
  onChange: (lang: Lang) => void;
  className?: string;
};

/** Selector ES | EN para la barra superior. */
const LanguageSwitch = ({ lang, onChange, className }: Props) => (
  <div className={cn("flex items-center gap-1", className)} role="group" aria-label="Idioma / Language">
    {(["es", "en"] as Lang[]).map((l) => (
      <button
        key={l}
        type="button"
        onClick={() => onChange(l)}
        aria-pressed={lang === l}
        className={cn(
          "rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition",
          lang === l ? "bg-white text-inspira-darkBlue" : "text-white/80 ring-1 ring-white/30 hover:bg-white/10"
        )}
      >
        {l}
      </button>
    ))}
  </div>
);

export default LanguageSwitch;
