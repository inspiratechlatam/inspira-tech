import React from "react";
import { MessageCircle } from "lucide-react";
import { whatsapp } from "@/config/program";
import { track } from "@/lib/analytics";

/** Botón flotante de WhatsApp con mensaje prellenado. No se muestra si no hay número configurado. */
const WhatsAppButton = () => {
  if (!whatsapp.number) return null;
  const href = `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(whatsapp.message)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("WhatsApp Clicked")}
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">Escríbenos</span>
    </a>
  );
};

export default WhatsAppButton;
