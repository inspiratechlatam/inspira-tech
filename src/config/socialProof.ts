/**
 * Prueba social de la landing.
 * Agrega aquí los enlaces y aparecerán solos en la sección "Testimonios".
 * Mientras estén vacíos, solo se muestran los testimonios escritos.
 */

/** Enlaces a publicaciones de Instagram, ej. "https://www.instagram.com/p/XXXXXXXXXXX/" o ".../reel/XXXXXXXXXXX/" */
export const instagramPosts: string[] = [
  // Ocultas por ahora (la comunidad muestra solo fotos). Para volver a mostrarlas, descomenta:
  // "https://www.instagram.com/p/DZTzjN3nGUv/",
  // "https://www.instagram.com/p/DXiqP1wjSiW/",
  // "https://www.instagram.com/reel/Dcv4BhKymn1/",
];

/** Fotos de la comunidad para la galería deslizable (están en public/images/comunidad). */
export const communityPhotos = [
  { src: "/images/comunidad/encuentro-1.webp", alt: "Encuentro presencial de la comunidad Inspira Tech" },
  { src: "/images/comunidad/scale-challenge.webp", alt: "Equipo de Inspira Tech en el Scale Challenge de la Universidad del Pacífico" },
  { src: "/images/comunidad/encuentro-3.webp", alt: "Mentoría durante un meetup de Inspira Tech" },
  { src: "/images/comunidad/shebuilds.webp", alt: "Comunidad conectada en el evento SheBuilds con Lovable y Anthropic" },
  { src: "/images/comunidad/encuentro-4.webp", alt: "Conversación durante un meetup de la comunidad" },
];

/** Publicaciones de LinkedIn (video) que se muestran incrustadas. Se usa el enlace de la publicación. */
export const linkedinPosts: string[] = [
  // Oculto por ahora. Para volver a mostrar el video, descomenta:
  // "https://www.linkedin.com/feed/update/urn:li:activity:7491553768828919808/",
];

/** Enlaces a videos de YouTube con testimonios, ej. "https://www.youtube.com/watch?v=XXXXXXXXXXX" */
export const videoTestimonials: string[] = [];

export const writtenTestimonials: {
  /** Cita textual de la persona. */
  quote?: string;
  /** Descripción del proyecto (cuando no hay cita textual). */
  description?: string;
  author: string;
  cohort: string;
  /** Qué creó (etiqueta corta). */
  product?: string;
  /** Foto de la persona (si no hay, se muestran sus iniciales). */
  avatar?: string;
  /** Imagen del producto que construyó. */
  productImage?: string;
  productImageAlt?: string;
}[] = [
  {
    quote:
      "Con la IA por fin pude pasar de la idea al producto real. Inspira Tech es una comunidad donde nos reunimos varias chicas a construir nuestras propias apps.",
    author: "Vania Carlos",
    cohort: "Comunidad Inspira Tech · AI Product Analyst",
    product: "Creó Tempow, su app hecha con Lovable",
    avatar: "/images/comunidad/vania-carlos.webp",
    productImage: "/images/comunidad/proyecto-tempow.webp",
    productImageAlt: "Tempow, app de productividad creada por Vania con Lovable",
  },
  {
    quote:
      "Este programa me está recordando que no se trata de tener todo listo, sino de aprender haciendo y construir en público junto a una comunidad increíble en toda LATAM.",
    author: "Kelly Salas",
    cohort: "Ing. Industrial · Logística",
    product: "Creó \"Tengo cáncer y ahora qué?\"",
    avatar: "/images/comunidad/kelly-salas.webp",
    productImage: "/images/comunidad/producto-tengo-cancer.webp",
    productImageAlt: "Tengo cáncer y ahora qué, plataforma con información para pacientes oncológicos y sus cuidadores",
  },
  {
    quote:
      "Aprendí a construir productos digitales utilizando IA, herramientas no-code y automatizaciones. Me llevo nuevos conocimientos, una comunidad increíble y un proyecto que seguiré desarrollando.",
    author: "Angélica Pérez",
    cohort: "Project Manager · Marketing",
    avatar: "/images/comunidad/angelica-perez.webp",
  },
  {
    quote:
      "Este programa me recordó que no se trata de tener todo perfecto, sino de aprender haciendo, iterar rápido y construir en público junto a una comunidad tech increíble en toda LATAM.",
    author: "Tatiana Muñoz",
    cohort: "1er lugar del Demo Day · Data Science & AI",
    product: "Creó Keimi, el Waze del skincare",
    avatar: "/images/comunidad/tatiana-munoz.webp",
    productImage: "/images/comunidad/producto-keimi.webp",
    productImageAlt: "Keimi, app web de skincare coreano personalizado",
  },
  {
    quote:
      "Este programa me está recordando que no se trata de tener todo listo, sino de aprender haciendo y construir en público junto a una comunidad increíble en toda LATAM.",
    author: "Javier Dominguez",
    cohort: "2do lugar del Demo Day · Docente universitario",
    product: "Creó Capacitación VIP",
    avatar: "/images/comunidad/javier-dominguez.webp",
    productImage: "/images/comunidad/producto-capacitacion-vip.webp",
    productImageAlt: "Capacitación VIP, plataforma de formación en oficios técnicos",
  },
  {
    quote:
      "Este programa me ha recordado algo muy valioso: no se trata de esperar a que todo esté perfecto, sino de aprender haciendo, iterar con intención y construir en comunidad.",
    author: "Karla Viera",
    cohort: "3er lugar del Demo Day · Psicoterapeuta",
    product: "Creó AmiKal Date Cuenta",
    avatar: "/images/comunidad/karla-viera.webp",
    productImage: "/images/comunidad/producto-amikal.webp",
    productImageAlt: "AmiKal Date Cuenta, plataforma de salud mental femenina",
  },
];

/** Devuelve la URL de inserción de Instagram, o null si el enlace no es válido. */
export const instagramEmbedUrl = (link: string): string | null => {
  try {
    const url = new URL(link);
    if (!/(^|\.)instagram\.com$/.test(url.hostname)) return null;
    const match = url.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed` : null;
  } catch {
    return null;
  }
};

/** Devuelve la URL de inserción de LinkedIn, o null si el enlace no es válido. */
export const linkedinEmbedUrl = (link: string): string | null => {
  try {
    const url = new URL(link);
    if (!/(^|\.)linkedin\.com$/.test(url.hostname)) return null;
    const match = decodeURIComponent(url.pathname).match(/urn:li:(activity|share|ugcPost):(\d+)/);
    return match ? `https://www.linkedin.com/embed/feed/update/urn:li:${match[1]}:${match[2]}` : null;
  } catch {
    return null;
  }
};

/** Devuelve la URL de inserción de YouTube (sin cookies), o null si el enlace no es válido. */
export const youtubeEmbedUrl = (link: string): string | null => {
  try {
    const url = new URL(link);
    let id: string | null = null;
    if (url.hostname === "youtu.be") id = url.pathname.slice(1);
    else if (/(^|\.)youtube\.com$/.test(url.hostname)) {
      id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]+)/)?.[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
};
