import React from "react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: React.ReactNode;
  /** Segundos que tarda en dar una vuelta completa. */
  duration?: number;
  className?: string;
};

/**
 * Fila horizontal que se desliza sola y en bucle, sin que nadie la toque.
 * Se pausa al pasar el mouse y se queda quieta si la persona pidió menos movimiento.
 */
const Marquee = ({ children, duration = 40, className }: MarqueeProps) => (
  <div
    className={cn(
      "group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
      className
    )}
  >
    <div
      className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
      style={{ animationDuration: `${duration}s` }}
    >
      <div className="flex shrink-0 items-stretch gap-4 pr-4">{children}</div>
      <div className="flex shrink-0 items-stretch gap-4 pr-4" aria-hidden="true">
        {children}
      </div>
    </div>
  </div>
);

export default Marquee;
