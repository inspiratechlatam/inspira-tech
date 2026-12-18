import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, CalendarDays, Camera, Check, Copy, ExternalLink, Lightbulb, Lock, PenLine, Rocket, Sparkles, Video } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Turnstile from "@/components/Turnstile";
import { track } from "@/lib/analytics";
import { submitLead } from "@/lib/leads";
import { DIAL_CODES, RETO_VIRAL_VISIBLE, recursos, retoViral, type Block, type Recurso } from "@/config/recursos";
import { TURNSTILE_SITE_KEY, program } from "@/config/program";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-inspira-purple focus:outline-none focus:ring-2 focus:ring-inspira-purple/30";

type Status = "idle" | "sending" | "done" | "error" | "unavailable" | "captcha";

const unlockKey = (id: string) => `inspira_recurso_${id}`;

/** Texto con **negrita** y \`código\`. */
const Code = ({ text }: { text: string }) => (
  <>
    {text.split("`").map((part, i) =>
      i % 2 ? <code key={i} className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.85em] text-inspira-purple">{part}</code> : <React.Fragment key={i}>{part}</React.Fragment>,
    )}
  </>
);
const Rich = ({ text }: { text: string }) => (
  <>
    {text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-inspira-darkBlue"><Code text={part} /></strong> : <Code key={i} text={part} />))}
  </>
);

const PromptBox = ({ title, text, resource }: { title: string; text: string; resource: string }) => {
  const [copied, setCopied] = useState(false);
  const step = title.match(/^Paso (\d+):\s*(.*)$/);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track("Resource Prompt Copied", { resource, prompt: title.slice(0, 40) });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin permiso para copiar: la persona puede seleccionar el texto */
    }
  };
  return (
    <div className="overflow-hidden rounded-2xl bg-[#0b0d3d] shadow-sm ring-1 ring-inspira-darkBlue/20">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-3 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {step ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-inspira-turquoise text-sm font-extrabold text-inspira-darkBlue">{step[1]}</span>
          ) : (
            <Sparkles className="h-5 w-5 shrink-0 text-inspira-turquoise" />
          )}
          <p className="min-w-0 text-sm font-bold leading-snug text-white sm:truncate">
            {step ? <><span className="text-white/60">Paso {step[1]} · </span>{step[2]}</> : title}
          </p>
        </div>
        <button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-white/20">
          {copied ? <Check className="h-3.5 w-3.5 text-inspira-turquoise" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copiado" : "Copiar prompt"}
        </button>
      </div>
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap border-t border-white/10 bg-black/20 p-3 font-mono text-[12px] sm:p-4 sm:text-[13px] leading-relaxed text-white/85">{text}</pre>
    </div>
  );
};

const Frame = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-200">
    <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-2">
      <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
      <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
      <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
      <span className="ml-2 truncate text-[11px] font-medium text-gray-500">{title}</span>
    </div>
    <div className="p-4">{children}</div>
  </div>
);

const Chip = ({ children, tone = "purple" }: { children: React.ReactNode; tone?: "purple" | "green" | "amber" | "blue" | "gray" }) => {
  const tones = {
    purple: "bg-inspira-purple/10 text-inspira-purple",
    green: "bg-inspira-teal/15 text-inspira-teal",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
    gray: "bg-gray-100 text-gray-600",
  };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${tones[tone]}`}>{children}</span>;
};

const MockCrm = () => (
  <Frame title="mi-crm.app / tablero">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[
        ["Guardadas", "gray", [["Banco Andino", "Analista de datos", "—"]]],
        ["Postulado", "blue", [["Tienda Verde", "Diseñador UX", "7 días"], ["Nova Labs", "Dev junior", "2 días"]]],
        ["Entrevista", "amber", [["Logística Sur", "Product jr.", "10 días"]]],
        ["Oferta", "green", [["Studio Pixel", "Frontend", "21 días"]]],
      ].map(([name, tone, cards]: any) => (
        <div key={name} className="rounded-xl bg-gray-50 p-2">
          <p className="mb-2 flex items-center justify-between text-[11px] font-bold text-gray-600">{name}<Chip tone={tone}>{cards.length}</Chip></p>
          <div className="space-y-2">
            {cards.map(([co, role, days]: string[]) => (
              <div key={co} className="rounded-lg bg-white p-2 shadow-sm ring-1 ring-gray-100">
                <p className="text-[11px] font-bold text-inspira-darkBlue">{co}</p>
                <p className="text-[10px] text-gray-500">{role}</p>
                <p className="mt-1 text-[10px] font-semibold text-inspira-purple">{days}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </Frame>
);

const MockBoletas = () => (
  <Frame title="boletas.app / nueva boleta">
    <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1.2fr]">
      <div className="mx-auto w-40 rotate-[-2deg] rounded-md bg-white p-3 text-[9px] leading-tight text-gray-500 shadow-md ring-1 ring-gray-200">
        <p className="text-center font-bold text-gray-700">BODEGA EL SOL</p>
        <p className="mt-2">2 x Leche .......... 9.80</p>
        <p>1 x Pan ........... 4.50</p>
        <p>3 x Fruta ......... 31.60</p>
        <p className="mt-2 border-t border-dashed pt-1 font-bold text-gray-700">TOTAL S/ 45.90</p>
        <p>12/12/2026</p>
      </div>
      <div className="text-center text-xl text-inspira-purple">→</div>
      <div className="space-y-2 rounded-xl bg-gray-50 p-3 text-[11px]">
        <p className="font-bold text-inspira-darkBlue">Lo que leyó la IA</p>
        {[["Comercio", "Bodega El Sol"], ["Monto", "S/ 45.90"], ["Fecha", "2026-12-12"]].map(([k, v]) => (
          <div key={k} className="flex justify-between rounded-md bg-white px-2 py-1 ring-1 ring-gray-100"><span className="text-gray-500">{k}</span><span className="font-semibold">{v}</span></div>
        ))}
        <div className="flex items-center justify-between rounded-md bg-white px-2 py-1 ring-1 ring-gray-100"><span className="text-gray-500">Categoría</span><Chip tone="amber">Comida (sugerida)</Chip></div>
        <p className="rounded-full bg-inspira-turquoise py-1.5 text-center font-bold text-inspira-darkBlue">Confirmar gasto</p>
      </div>
    </div>
  </Frame>
);

const MockApuntes = () => (
  <Frame title="apuntes.app / chat">
    <div className="space-y-3 text-[12px]">
      <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-inspira-purple px-3 py-2 text-white">¿Qué es un agente de IA?</div>
      <div className="max-w-[88%] rounded-2xl rounded-bl-sm bg-gray-100 px-3 py-2 text-gray-700">
        Es un sistema que recibe un objetivo, decide qué pasos seguir y usa herramientas para lograrlo, en lugar de solo responder una pregunta.
        <div className="mt-2 flex flex-wrap gap-1.5"><Chip>Guia-agentes.pdf · p. 12</Chip><Chip>Guia-agentes.pdf · p. 14</Chip></div>
      </div>
      <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-inspira-purple px-3 py-2 text-white">¿Y cuál es la capital de Mongolia?</div>
      <div className="max-w-[88%] rounded-2xl rounded-bl-sm bg-gray-100 px-3 py-2 text-gray-700">No lo encuentro en tus apuntes.</div>
    </div>
  </Frame>
);

const MockBecas = () => (
  <Frame title="radar-becas.app / hoy">
    <div className="space-y-2">
      {[
        ["Beca Excelencia Posgrado", "Perú · cierra en 5 días", 92, "green"],
        ["Programa Jóvenes Líderes", "Chile · cierra en 21 días", 78, "blue"],
        ["Fondo Investigación Abierta", "Internacional · cierra en 40 días", 54, "amber"],
      ].map(([name, meta, score, tone]: any) => (
        <div key={name} className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 ring-1 ring-gray-100">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${tone === "green" ? "bg-inspira-teal/15 text-inspira-teal" : tone === "blue" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>{score}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold text-inspira-darkBlue">{name}</p>
            <p className="text-[10px] text-gray-500">{meta}</p>
          </div>
          <Chip tone="purple">Nueva</Chip>
        </div>
      ))}
    </div>
  </Frame>
);

const MockPedidos = () => (
  <Frame title="Telegram + panel de pedidos">
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 rounded-xl bg-sky-50 p-3 text-[11px]">
        <div className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-sky-500 px-2.5 py-1.5 text-white">Quiero 2 polos negros talla M</div>
        <div className="w-fit max-w-[85%] rounded-xl rounded-bl-sm bg-white px-2.5 py-1.5 text-gray-700 shadow-sm">¡Listo! ¿Lo recoges o te lo enviamos?</div>
        <div className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-sky-500 px-2.5 py-1.5 text-white">Envío a domicilio</div>
        <div className="w-fit max-w-[85%] rounded-xl rounded-bl-sm bg-white px-2.5 py-1.5 text-gray-700 shadow-sm">Tu pedido #14 está listo 🎉</div>
      </div>
      <div className="rounded-xl bg-gray-50 p-3 text-[11px]">
        <div className="mb-2 grid grid-cols-3 gap-2 text-center">
          {[["Pedidos", "9"], ["Ventas", "S/ 310"], ["Pendientes", "3"]].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-white p-1.5 ring-1 ring-gray-100"><p className="text-sm font-extrabold text-inspira-darkBlue">{v}</p><p className="text-[9px] text-gray-500">{k}</p></div>
          ))}
        </div>
        {[["#14 Lucía · 2 polos negros (M)", "Envío · hoy", "Listo", "green"], ["#15 Marco · 1 casaca denim (L)", "Recojo · mañana", "Preparando", "amber"]].map(([a, t, s, tone]: any) => (
          <div key={a} className="mb-1.5 flex items-center justify-between rounded-lg bg-white px-2 py-1.5 ring-1 ring-gray-100">
            <div><p className="font-semibold text-inspira-darkBlue">{a}</p><p className="text-[9px] text-gray-500">{t}</p></div>
            <Chip tone={tone}>{s}</Chip>
          </div>
        ))}
      </div>
    </div>
  </Frame>
);

const Mockup = ({ kind, caption, image }: { kind: "crm" | "boletas" | "apuntes" | "becas" | "pedidos"; caption: string; image?: string }) => {
  const map = { crm: MockCrm, boletas: MockBoletas, apuntes: MockApuntes, becas: MockBecas, pedidos: MockPedidos } as const;
  const View = map[kind];
  return (
    <figure>
      {image ? <img src={image} alt={caption} loading="lazy" className="w-full rounded-2xl shadow-md ring-1 ring-gray-200" /> : <View />}
      <figcaption className="mt-2 text-center text-xs text-gray-500">{caption} (datos de ejemplo)</figcaption>
    </figure>
  );
};

const PromoCard = ({ block, resource }: { block: Extract<Block, { t: "promo" }>; resource: string }) => {
  const stats = [
    { icon: CalendarDays, big: `${program.sessions} semanas`, small: "un sábado por semana" },
    { icon: Video, big: "Clases en vivo", small: "con acompañamiento" },
    { icon: Rocket, big: "1 proyecto", small: "terminado y publicado" },
  ];
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#040535] via-[#1b1a8a] to-[#4740ff] p-5 text-white shadow-lg sm:p-6 md:p-8">
      {/* gráfico decorativo */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-inspira-turquoise/25 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-inspira-green/20 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-6 top-6 grid grid-cols-4 gap-2 opacity-40">
        {Array.from({ length: 12 }).map((_, n) => (
          <span key={n} className="h-1.5 w-1.5 rounded-full bg-inspira-turquoise" />
        ))}
      </div>

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-inspira-turquoise ring-1 ring-white/20">
          <Sparkles className="h-3.5 w-3.5" /> Programa Inspira Tech
        </span>
        <h4 className="mt-4 max-w-xl text-2xl font-extrabold leading-tight md:text-3xl">{block.title}</h4>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">{block.text}</p>

        {block.full && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {stats.map(({ icon: Icon, big, small }) => (
              <div key={big} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm sm:block sm:p-4">
                <Icon className="h-5 w-5 shrink-0 text-inspira-turquoise" />
                <div>
                  <p className="font-montserrat text-base font-extrabold sm:mt-2 sm:text-lg">{big}</p>
                  <p className="text-xs text-white/70">{small}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={block.cta.href}
            target="_blank"
            rel="noopener"
            onClick={() => track("Resource CTA Clicked", { resource, label: block.cta.label })}
            className="inline-flex items-center gap-2 rounded-full bg-inspira-turquoise px-7 py-3 text-sm font-bold text-inspira-darkBlue shadow-lg shadow-inspira-turquoise/30 hover:brightness-95"
          >
            {block.cta.label} <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            to="/"
            onClick={() => track("Resource CTA Clicked", { resource, label: "Conoce más" })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-inspira-turquoise"
          >
            Conoce más <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

const Blocks = ({ blocks, resource }: { blocks: Block[]; resource: string }) => (
  <div className="space-y-5">
    {blocks.map((b, i) => {
      switch (b.t) {
        case "h2":
          return (
            <h3 key={i} className="flex items-center gap-3 pt-8 text-2xl font-extrabold text-inspira-darkBlue first:pt-0">
              <span className="h-7 w-1.5 rounded-full bg-gradient-to-b from-inspira-purple to-inspira-turquoise" />
              {b.text}
            </h3>
          );
        case "h3":
          return <h4 key={i} className="pt-2 text-lg font-bold text-inspira-darkBlue">{b.text}</h4>;
        case "project":
          return (
            <div key={i} className="mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-[#040535] to-[#4740ff] p-6 text-white md:p-8">
              <div className="flex items-center gap-4">
                <span className="font-montserrat text-5xl font-extrabold text-inspira-turquoise md:text-6xl">0{b.n}</span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Proyecto</p>
                  <h3 className="text-2xl font-extrabold md:text-3xl">{b.title}</h3>
                </div>
              </div>
              <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/90"><strong className="text-inspira-turquoise">Qué resuelve:</strong> {b.solves}</p>
            </div>
          );
        case "link":
          return (
            <a key={i} href={b.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-inspira-darkBlue/5 px-4 py-2 text-sm font-semibold text-inspira-blue ring-1 ring-inspira-blue/20 transition hover:bg-inspira-blue/10">
              <ExternalLink className="h-4 w-4" /> {b.label}
            </a>
          );
        case "p":
          return <p key={i} className="leading-relaxed text-gray-700"><Rich text={b.text} /></p>;
        case "callout":
          {
            const styles = {
              tip: { box: "bg-amber-50 text-amber-900 ring-amber-200", icon: <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" /> },
              warn: { box: "bg-orange-50 text-orange-900 ring-orange-200", icon: <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" /> },
              evidence: { box: "bg-emerald-50 text-emerald-900 ring-emerald-200", icon: <Camera className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> },
              turno: { box: "bg-inspira-purple/5 text-inspira-darkBlue ring-inspira-purple/20", icon: <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-inspira-purple" /> },
            } as const;
            const s = styles[b.tone ?? "tip"];
            return (
              <div key={i} className={`flex gap-3 rounded-2xl p-4 text-sm leading-relaxed ring-1 ${s.box}`}>
                {s.icon}
                <p><Rich text={b.text} /></p>
              </div>
            );
          }
        case "diagram":
          return (
            <pre key={i} className="overflow-x-auto rounded-2xl bg-[#0b0d3d] p-4 font-mono text-[12px] leading-relaxed text-inspira-turquoise ring-1 ring-inspira-darkBlue/20">{b.text}</pre>
          );
        case "table":
          return (
            <div key={i} className="overflow-x-auto rounded-2xl ring-1 ring-gray-200">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <thead>
                  <tr>
                    {b.head.map((h) => (
                      <th key={h} className="bg-gray-50 px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wide text-inspira-darkBlue">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((row, n) => (
                    <tr key={n} className={n % 2 ? "bg-gray-50/60" : "bg-white"}>
                      {row.map((cell, k) => (
                        <td key={k} className={`px-4 py-2.5 align-top ${k === 0 ? "font-semibold text-inspira-darkBlue" : "text-gray-700"}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        case "mockup":
          return <Mockup key={i} kind={b.kind} caption={b.caption} image={b.image} />;
        case "promo":
          return <PromoCard key={i} block={b} resource={resource} />;
        case "list": {
          if (b.cards) {
            return (
              <div key={i} className="grid gap-3 md:grid-cols-3">
                {b.items.map((item, n) => (
                  <div key={item} className="rounded-2xl bg-gray-50 p-5 text-sm leading-relaxed text-gray-700 ring-1 ring-gray-200">
                    <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-inspira-purple text-sm font-bold text-white">{n + 1}</span>
                    <Rich text={item} />
                  </div>
                ))}
              </div>
            );
          }
          return (
            <ul key={i} className="space-y-2">
              {b.items.map((item, n) => (
                <li key={item} className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3 leading-relaxed text-gray-700 ring-1 ring-gray-100">
                  {b.ordered ? (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-inspira-purple to-[#0f3994] text-xs font-bold text-white">{n + 1}</span>
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-inspira-teal/15">
                      <Check className="h-4 w-4 text-inspira-teal" />
                    </span>
                  )}
                  <span><Rich text={item} /></span>
                </li>
              ))}
            </ul>
          );
        }
        case "prompt":
          return <PromptBox key={i} title={b.title} text={b.text} resource={resource} />;
        case "specs":
          return (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              {b.rows.map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200">
                  <p className="text-xs font-bold uppercase tracking-widest text-inspira-purple">{label}</p>
                  <p className="mt-1 text-sm text-gray-700">{value}</p>
                </div>
              ))}
            </div>
          );
      }
    })}
  </div>
);

const ResourceCard = ({ recurso }: { recurso: Recurso }) => {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("+51");
  const [celular, setCelular] = useState("");
  const [acepto, setAcepto] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [open] = useState(true);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const onToken = useCallback((t: string) => setToken(t), []);

  // Quien ya dejó sus datos antes no tiene que volver a escribirlos (solo se guarda un marcador, sin datos personales).
  useEffect(() => {
    try {
      if (localStorage.getItem(unlockKey(recurso.id))) setStatus("done");
    } catch {
      /* sin acceso al almacenamiento */
    }
  }, [recurso.id]);

  const unlocked = status === "done";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const phone = `${codigo}${celular.replace(/[\s-]/g, "")}`;
    if (nombre.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(correo.trim()) || !/^\+[0-9]{7,18}$/.test(phone) || !acepto) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    track("Resource Form Submitted", { resource: recurso.id });
    const result = await submitLead({ nombre, correo, celular: phone, recurso: recurso.id, acepto, website, turnstileToken: token });
    if (!("reason" in result)) {
      track("Resource Unlocked", { resource: recurso.id });
      try {
        localStorage.setItem(unlockKey(recurso.id), "1");
      } catch {
        /* sin acceso al almacenamiento */
      }
      setStatus("done");
      return;
    }
    setStatus(result.reason === "not_configured" ? "unavailable" : result.reason === "captcha" ? "captcha" : "error");
    setAttempt((n) => n + 1);
  };

  return (
    <article className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:p-6 md:p-8">
      <span className="rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-inspira-purple">
        {recurso.format}
      </span>
      <h2 className="mt-3 text-2xl font-bold text-inspira-darkBlue md:text-3xl">{recurso.title}</h2>
      <p className="mt-1 font-medium text-inspira-purple">{recurso.subtitle}</p>
      <p className="mt-3 text-gray-600">{recurso.description}</p>

      {!unlocked && open && (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4 rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200">
          <p className="font-semibold text-inspira-darkBlue">Déjanos tus datos y ve el recurso al instante</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Nombre
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" maxLength={60} className={`${inputClass} mt-1`} />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Correo
              <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" maxLength={120} className={`${inputClass} mt-1`} />
            </label>
          </div>
          <div className="block text-sm font-medium text-gray-700">
            Celular (WhatsApp)
            <div className="mt-1 flex gap-2">
              <select value={codigo} onChange={(e) => setCodigo(e.target.value)} aria-label="Código de país" className={`${inputClass} w-auto`}>
                {DIAL_CODES.map((d) => (
                  <option key={d.code} value={d.code}>{d.label}</option>
                ))}
              </select>
              <input type="tel" value={celular} onChange={(e) => setCelular(e.target.value)} autoComplete="tel-national" maxLength={20} placeholder="987654321" className={inputClass} />
            </div>
          </div>
          {/* Campo trampa contra bots */}
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <label className="flex items-start gap-2 text-xs text-gray-600">
            <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-0.5" />
            <span>
              Acepto que Inspira Tech use mi correo y mi celular para contactarme con novedades de sus programas, según su{" "}
              <Link to="/privacidad" className="underline">política de privacidad</Link>.
            </span>
          </label>
          {TURNSTILE_SITE_KEY && <Turnstile siteKey={TURNSTILE_SITE_KEY} onToken={onToken} resetKey={attempt} />}
          {status === "error" && <p role="alert" className="text-sm text-red-600">Revisa tu nombre, tu correo y tu celular, y marca la casilla de aceptación.</p>}
          {status === "captcha" && <p role="alert" className="text-sm text-red-600">No pudimos verificar que eres una persona. Inténtalo de nuevo.</p>}
          {status === "unavailable" && <p role="alert" className="text-sm text-amber-700">Este formulario aún no está habilitado. Inténtalo más tarde.</p>}
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full rounded-full bg-inspira-turquoise px-6 py-3 font-semibold text-inspira-darkBlue hover:brightness-95 disabled:opacity-60 sm:w-auto sm:px-10"
          >
            {status === "sending" ? "Enviando..." : "Ver el recurso"}
          </button>
        </form>
      )}

      {unlocked && (
        <div className="mt-8 border-t border-gray-200 pt-8">
          {recurso.content.length === 0 ? (
            <p className="text-gray-600">El contenido de este recurso estará disponible muy pronto.</p>
          ) : (
            <Blocks blocks={recurso.content} resource={recurso.id} />
          )}
        </div>
      )}
    </article>
  );
};

const RecursoTile = ({ recurso }: { recurso: Recurso }) => (
  <Link
    to={`/recursos/${recurso.id}`}
    onClick={() => track("Resource Opened", { resource: recurso.id })}
    className="group flex h-full flex-col rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-md md:p-7"
  >
    <div className="flex items-start justify-between gap-3">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-inspira-purple/10 text-3xl">{recurso.emoji}</span>
      <span className="rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-inspira-purple">🎁 {recurso.tag}</span>
    </div>
    <h2 className="mt-5 text-2xl font-bold text-inspira-darkBlue">{recurso.title}</h2>
    <p className="mt-1 text-sm font-medium text-inspira-purple">{recurso.subtitle}</p>
    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-600">{recurso.description}</p>
    <div className="mt-auto pt-6">
      <span className="inline-flex items-center gap-2 rounded-full bg-inspira-turquoise px-6 py-3 font-semibold text-inspira-darkBlue transition group-hover:brightness-95">
        Ver el recurso completo <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </div>
  </Link>
);

export const RecursoDetalle = () => {
  const { id } = useParams();
  const recurso = recursos.find((r) => r.id === id);

  useEffect(() => {
    document.title = recurso ? `${recurso.title} - Inspira Tech` : "Recurso no encontrado - Inspira Tech";
    window.scrollTo(0, 0);
  }, [recurso]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="bg-gradient-to-br from-[#040535] to-[#4740ff] px-4 pb-10 pt-28 md:pb-12 md:pt-36">
        <div className="container mx-auto max-w-3xl text-center">
          <Link to="/recursos" className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-inspira-turquoise ring-1 ring-white/20 hover:bg-white/20">
            ← Todos los recursos
          </Link>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            {recurso ? `${recurso.emoji} ${recurso.tag}` : "Recurso no encontrado"}
          </h1>
        </div>
      </section>
      <section className="bg-gray-50 px-2 py-8 sm:px-4 md:py-14">
        <div className="mx-auto max-w-4xl">
          {recurso ? (
            <ResourceCard recurso={recurso} />
          ) : (
            <p className="text-center text-gray-600">
              Este recurso no existe. <Link to="/recursos" className="font-semibold text-inspira-purple underline">Ver todos los recursos</Link>
            </p>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

const Recursos = () => {
  useEffect(() => {
    document.title = "Recursos gratis - Inspira Tech";
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="bg-gradient-to-br from-[#040535] to-[#4740ff] px-4 pb-12 pt-28 md:pb-14 md:pt-36">
        <div className="container mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-inspira-turquoise ring-1 ring-white/20">
            Recursos gratis
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            Empieza a usar la IA hoy, sin costo
          </h1>
        </div>
      </section>

      <section className="bg-gray-50 px-4 py-10 md:py-14">
        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2">
          {recursos.map((r) => (
            <RecursoTile key={r.id} recurso={r} />
          ))}
        </div>
      </section>

      {/* Reto viral: oculto hasta activar RETO_VIRAL_VISIBLE en src/config/recursos.ts */}
      {RETO_VIRAL_VISIBLE && (
        <section className="bg-white px-4 py-10 md:py-14">
          <div className="mx-auto max-w-4xl text-center">
            <span className="rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-inspira-purple">
              {retoViral.tag}
            </span>
            <h2 className="mt-4 text-3xl font-bold text-inspira-darkBlue md:text-4xl">{retoViral.title}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-gray-600">{retoViral.subtitle}</p>
            <div className="mt-8 grid gap-4 text-left md:grid-cols-3">
              {retoViral.steps.map((s, i) => (
                <div key={s.title} className="rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-inspira-purple text-sm font-bold text-white">{i + 1}</span>
                  <p className="mt-3 font-bold text-inspira-darkBlue">{s.title}</p>
                  <p className="mt-1 text-sm text-gray-600">{s.text}</p>
                </div>
              ))}
            </div>
            {retoViral.url && (
              <a
                href={retoViral.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("Viral Challenge Clicked")}
                className="mt-8 inline-block rounded-full bg-inspira-turquoise px-8 py-3 font-semibold text-inspira-darkBlue hover:brightness-95"
              >
                {retoViral.cta}
              </a>
            )}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default Recursos;
