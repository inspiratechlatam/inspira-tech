import React, { useEffect, useMemo, useState } from "react";
import { Check, Minus, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CONTACT_EMAIL } from "@/config/program";
import { content, type Lang } from "@/config/empresasContent";
import { track } from "@/lib/analytics";

/**
 * Página para empresas e instituciones. Está oculta: no aparece en el menú
 * y se pide a los buscadores que no la indexen. Se comparte solo por link.
 */

const initialLang = (): Lang => {
  const q = new URLSearchParams(window.location.search).get("lang");
  if (q === "en" || q === "es") return q;
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "es";
};

const scrollToForm = (location: string) => {
  track("Diagnostic CTA Clicked", { location });
  document.getElementById("diagnostico")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const DiagnosticButton = ({ location, label, className = "" }: { location: string; label: string; className?: string }) => (
  <button type="button" onClick={() => scrollToForm(location)} className={`btn-primary text-center ${className}`}>
    {label}
  </button>
);

const Empresas = () => {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = content[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = "es";
    };
  }, [lang]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t.docTitle;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, [t.docTitle]);

  // ---- Calculadora ----
  const [people, setPeople] = useState(26);
  const [hoursPerWeek, setHoursPerWeek] = useState(2);
  const [costPerHour, setCostPerHour] = useState(30);
  const monthly = useMemo(() => Math.round(people * hoursPerWeek * 4 * 10) / 10, [people, hoursPerWeek]);
  const money = useMemo(() => Math.round(monthly * costPerHour), [monthly, costPerHour]);
  const fte = useMemo(() => (monthly / 160).toFixed(1), [monthly]);
  const fmt = (n: number) => n.toLocaleString(lang === "en" ? "en-US" : "es-PE");

  // ---- Formulario ----
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    if (!get("name") || !get("company") || !get("role") || !get("email") || !get("size")) {
      setError(true);
      return;
    }
    setError(false);
    const body = [
      `${t.form.fields.name}: ${get("name")}`,
      `${t.form.fields.company}: ${get("company")}`,
      `${t.form.fields.role}: ${get("role")}`,
      `${t.form.fields.email}: ${get("email")}`,
      `${t.form.fields.size}: ${get("size")}`,
      `${t.form.fields.process}: ${get("process") || "-"}`,
    ].join("\n");
    track("Diagnostic Form Submitted", { size: get("size"), lang });
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-inspira-purple focus:outline-none focus:ring-2 focus:ring-inspira-purple/30";

  return (
    <div className="min-h-screen">
      <Navbar language={{ lang, onChange: setLang }} />

      {/* 1. Hero */}
      <section className="bg-gradient-to-br from-[#040535] to-[#4740ff] px-4 pb-14 pt-28 md:pb-16 md:pt-36">
        <div className="container mx-auto max-w-4xl text-center">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-inspira-turquoise ring-1 ring-white/20">
            {t.hero.tag}
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{t.hero.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/90">{t.hero.subtitle}</p>
          <div className="mt-8">
            <DiagnosticButton location="hero" label={t.hero.cta} className="w-full px-8 py-4 text-base shadow-lg shadow-inspira-turquoise/30 sm:w-auto" />
          </div>
        </div>
      </section>

      {/* 2. Barra de confianza */}
      <section className="bg-gray-50 px-4 py-10">
        <div className="container mx-auto max-w-5xl">
          <div className="grid gap-6 text-center sm:grid-cols-3">
            {t.trust.items.map((item) => (
              <div key={item.label}>
                <p className="font-montserrat text-4xl font-extrabold text-inspira-purple">{item.value}</p>
                <p className="mx-auto mt-1 max-w-[16rem] text-sm text-gray-600">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Por qué ahora */}
      <section className="bg-white px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading title={t.why.title} subtitle={t.why.subtitle} />
          <div className="grid gap-6 md:grid-cols-3">
            {t.why.cards.map((c) => (
              <div key={c.title} className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-gray-200">
                <p className="text-xl font-bold text-inspira-darkBlue">{c.title}</p>
                <p className="mt-3 text-gray-600">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Antes y después */}
      <section className="bg-gray-50 px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-5xl">
          <SectionHeading eyebrow={t.beforeAfter.eyebrow} title={t.beforeAfter.title} subtitle={t.beforeAfter.subtitle} />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-gray-200/60 p-7">
              <p className="text-sm font-bold uppercase tracking-widest text-gray-500">{t.beforeAfter.todayLabel}</p>
              <ol className="mt-4 space-y-3">
                {t.beforeAfter.today.map((s, i) => (
                  <li key={s} className="flex gap-3 text-gray-600">
                    <span className="font-bold text-gray-400">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-5 font-semibold text-gray-700">{t.beforeAfter.todayResult}</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-inspira-darkBlue to-inspira-blue p-7 text-white shadow-lg">
              <p className="text-sm font-bold uppercase tracking-widest text-inspira-turquoise">{t.beforeAfter.withLabel}</p>
              <ol className="mt-4 space-y-3">
                {t.beforeAfter.with.map((s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="font-bold text-inspira-turquoise">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-5 font-semibold text-inspira-turquoise">{t.beforeAfter.withResult}</p>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-gray-500">{t.beforeAfter.note}</p>
        </div>
      </section>

      {/* 5. Casos por área */}
      <section className="bg-white px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading title={t.areas.title} subtitle={t.areas.subtitle} />
          <Tabs
            defaultValue="0"
            className="hidden md:block"
            onValueChange={(v) => track("Area Tab Clicked", { area: t.areas.items[Number(v)].tab })}
          >
            <TabsList className="flex h-auto flex-wrap justify-center gap-2 bg-transparent">
              {t.areas.items.map((a, i) => (
                <TabsTrigger
                  key={a.tab}
                  value={String(i)}
                  className="rounded-full px-5 py-2 data-[state=active]:bg-inspira-purple data-[state=active]:text-white"
                >
                  {a.tab}
                </TabsTrigger>
              ))}
            </TabsList>
            {t.areas.items.map((a, i) => (
              <TabsContent key={a.tab} value={String(i)} className="mt-6 rounded-2xl bg-gray-50 p-8 ring-1 ring-gray-200">
                <p className="text-lg text-gray-700">{a.case}</p>
                <p className="mt-4 text-inspira-darkBlue">
                  <span className="font-bold">{t.areas.deliverable}: </span>
                  {a.deliverable}
                </p>
              </TabsContent>
            ))}
          </Tabs>
          <Accordion type="single" collapsible className="md:hidden" onValueChange={(v) => v && track("Area Tab Clicked", { area: v })}>
            {t.areas.items.map((a) => (
              <AccordionItem key={a.tab} value={a.tab} className="mb-3 rounded-2xl border border-gray-200 bg-gray-50 px-5">
                <AccordionTrigger className="py-4 text-left font-semibold">{a.tab}</AccordionTrigger>
                <AccordionContent className="pb-4 text-gray-700">
                  <p>{a.case}</p>
                  <p className="mt-3 text-inspira-darkBlue">
                    <span className="font-bold">{t.areas.deliverable}: </span>
                    {a.deliverable}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 6. Metodología */}
      <section className="bg-gray-50 px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading title={t.method.title} />
          <ol className="grid gap-6 md:grid-cols-4">
            {t.method.steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-inspira-turquoise font-bold text-inspira-darkBlue">
                  {i + 1}
                </span>
                <p className="mt-4 text-lg font-bold text-inspira-darkBlue">{s.title}</p>
                <p className="mt-2 text-gray-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Caso de éxito (sin testimonio hasta tener uno aprobado) */}
      <section className="bg-white px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading eyebrow={t.caseStudy.eyebrow} title={t.caseStudy.title} subtitle={t.caseStudy.subtitle} />
          <div className="grid gap-6 rounded-3xl bg-gradient-to-br from-inspira-darkBlue to-[#0f3994] p-6 text-white md:grid-cols-3 md:p-10">
            {[
              [t.caseStudy.challengeLabel, t.caseStudy.challenge],
              [t.caseStudy.solutionLabel, t.caseStudy.solution],
              [t.caseStudy.resultLabel, t.caseStudy.result],
            ].map(([label, text]) => (
              <div key={label}>
                <p className="text-sm font-bold uppercase tracking-widest text-inspira-turquoise">{label}</p>
                <p className="mt-3 text-white/90">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Evidencia externa */}
      <section className="bg-gray-50 px-4 py-12 md:py-16">
        <div className="mx-auto max-w-4xl">
          <SectionHeading title={t.evidence.title} />
          <div className="grid gap-5 md:grid-cols-2">
            {t.evidence.cases.map((c) => (
              <div key={c.url} className="flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
                <span className="w-fit rounded-full bg-inspira-purple/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-inspira-purple">
                  {c.industry}
                </span>
                <p className="mt-4 font-montserrat text-3xl font-extrabold text-inspira-darkBlue">{c.stat}</p>
                <p className="mt-2 flex-1 text-sm text-gray-600">{c.text}</p>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("Evidence Case Clicked", { industry: c.industry })}
                  className="mt-4 text-sm font-semibold text-inspira-purple hover:underline"
                >
                  {t.evidence.linkLabel} →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Planes */}
      <section className="bg-white px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading title={t.plans.title} subtitle={t.plans.subtitle} />
          <div className="grid items-center gap-6 md:grid-cols-3">
            {t.plans.list.map((p) => (
              <div
                key={p.name}
                className={`relative flex flex-col rounded-3xl bg-white p-7 ${
                  p.recommended ? "border-2 border-inspira-purple py-10 shadow-xl md:-my-4" : "shadow-sm ring-1 ring-gray-200"
                }`}
              >
                {p.recommended && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-inspira-purple px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
                    {t.plans.recommended}
                  </span>
                )}
                <p className="font-montserrat text-2xl font-extrabold text-inspira-darkBlue">{p.name}</p>
                <p className="mt-1 text-gray-500">{p.tagline}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-inspira-teal" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 font-bold text-inspira-darkBlue">{p.price}</p>
                <DiagnosticButton location={`plan_${p.name}`} label={t.plans.cta} className="mt-4 w-full px-6 py-3" />
              </div>
            ))}
          </div>

          <div className="mt-12">
            <h3 className="mb-4 text-center text-xl font-bold text-inspira-darkBlue">{t.plans.compareTitle}</h3>
            <div className="overflow-x-auto rounded-3xl ring-1 ring-gray-200">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="bg-gray-50 p-4" />
                    {t.plans.list.map((pl) => (
                      <th
                        key={pl.name}
                        className={`p-4 text-center font-montserrat text-base font-extrabold ${
                          pl.recommended ? "bg-inspira-purple text-white" : "bg-gray-50 text-inspira-darkBlue"
                        }`}
                      >
                        {pl.name}
                        {pl.recommended && (
                          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-widest text-inspira-turquoise">
                            {t.plans.recommended}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.plans.compare.map((row, r) => (
                    <tr key={row.label} className={r % 2 ? "bg-gray-50/60" : "bg-white"}>
                      <td className="p-4 font-medium text-gray-700">{row.label}</td>
                      {row.values.map((v, i) => {
                        const yes = v === "Sí" || v === "Yes";
                        const no = v === "No";
                        return (
                          <td key={i} className={`p-4 text-center ${t.plans.list[i].recommended ? "bg-inspira-purple/5" : ""}`}>
                            {yes ? (
                              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-inspira-teal/15 text-inspira-teal">
                                <Check className="h-4 w-4" aria-label={v} />
                              </span>
                            ) : no ? (
                              <Minus className="mx-auto h-4 w-4 text-gray-300" aria-label={v} />
                            ) : (
                              <span className="font-bold text-inspira-darkBlue">{v}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Calculadora */}
      <section className="bg-gray-50 px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-3xl">
          <SectionHeading title={t.calc.title} subtitle={t.calc.intro} />
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-200 md:p-8">
            <div className="grid gap-5 md:grid-cols-3">
              <label className="block text-sm font-medium text-gray-700">
                {t.calc.people}
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={people}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(5000, Number(e.target.value) || 1));
                    setPeople(v);
                    track("Calculator Changed", { field: "people", value: v });
                  }}
                  className={`${inputClass} mt-1`}
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                {t.calc.hours}
                <input
                  type="number"
                  min={0.5}
                  max={40}
                  step={0.5}
                  value={hoursPerWeek}
                  onChange={(e) => {
                    const v = Math.max(0.5, Math.min(40, Number(e.target.value) || 0.5));
                    setHoursPerWeek(v);
                    track("Calculator Changed", { field: "hours", value: v });
                  }}
                  className={`${inputClass} mt-1`}
                />
                <span className="mt-1 block text-xs font-normal text-gray-500">{t.calc.hoursHelp}</span>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                {t.calc.cost}
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={costPerHour}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(2000, Number(e.target.value) || 1));
                    setCostPerHour(v);
                    track("Calculator Changed", { field: "cost", value: v });
                  }}
                  className={`${inputClass} mt-1`}
                />
                <span className="mt-1 block text-xs font-normal text-gray-500">{t.calc.costHelp}</span>
              </label>
            </div>
            <div className="mt-6 grid gap-4 rounded-2xl bg-inspira-darkBlue p-6 text-center text-white sm:grid-cols-2" aria-live="polite">
              <div>
                <p className="font-montserrat text-4xl font-extrabold text-inspira-turquoise md:text-5xl">{fmt(monthly)}</p>
                <p className="mt-1 text-sm text-white/85">{t.calc.hoursLabel}</p>
              </div>
              <div>
                <p className="font-montserrat text-4xl font-extrabold text-inspira-turquoise md:text-5xl">S/ {fmt(money)}</p>
                <p className="mt-1 text-sm text-white/85">{t.calc.moneyLabel}</p>
              </div>
              <p className="text-sm text-white/80 sm:col-span-2">{t.calc.fteLabel(fte)}</p>
            </div>
            <div className="mt-6 text-center">
              <DiagnosticButton location="calculadora" label={t.calc.cta} className="px-8 py-3" />
            </div>
            <p className="mt-4 text-center text-xs text-gray-500">{t.calc.note}</p>
          </div>
        </div>
      </section>

      {/* 11. Quién lidera */}
      <section className="bg-white px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-5xl">
          <SectionHeading title={t.leader.title} />
          <div className="grid items-center gap-8 md:grid-cols-[260px_1fr]">
            <img
              src="/team/carmen-nepo.png"
              alt={t.leader.name}
              loading="lazy"
              className="mx-auto h-64 w-64 rounded-3xl object-cover object-top shadow-lg"
            />
            <div>
              <p className="font-montserrat text-2xl font-extrabold text-inspira-darkBlue">{t.leader.name}</p>
              <p className="text-gray-500">{t.leader.role}</p>
              <p className="mt-4 text-lg text-gray-700">{t.leader.bio}</p>
              <p className="mt-5 text-sm font-bold uppercase tracking-widest text-inspira-purple">{t.leader.credentialsTitle}</p>
              <ul className="mt-3 space-y-2">
                {t.leader.credentials.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-gray-700">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-inspira-teal" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
              <a
                href="https://www.linkedin.com/in/carmen-rosa-nepo-gamero/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block font-semibold text-inspira-purple hover:underline"
              >
                {t.leader.linkedin}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Preguntas frecuentes */}
      <section className="bg-gray-50 px-4 py-12 md:py-16">
        <div className="container mx-auto max-w-3xl">
          <SectionHeading title={t.faq.title} />
          <Accordion type="single" collapsible onValueChange={(v) => v && track("FAQ Opened", { question: v, page: "empresas" })}>
            {t.faq.items.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="mb-3 rounded-2xl border border-gray-200 bg-white px-5">
                <AccordionTrigger className="py-4 text-left font-semibold">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-4 text-gray-600">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 13. Llamado final y formulario */}
      <section id="diagnostico" className="scroll-mt-20 bg-gradient-to-br from-inspira-darkBlue to-[#0f3994] px-4 py-12 md:py-16">
        <div className="container mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-2">
          <div className="text-white">
            <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">{t.form.title}</h2>
            <p className="mt-4 text-lg text-white/90">{t.form.subtitle}</p>
            <p className="mt-4 font-semibold text-inspira-turquoise">{t.form.urgency}</p>
          </div>
          <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl md:p-8">
            {[
              ["name", t.form.fields.name, "text"],
              ["company", t.form.fields.company, "text"],
              ["role", t.form.fields.role, "text"],
              ["email", t.form.fields.email, "email"],
            ].map(([name, label, type]) => (
              <label key={name} className="block text-sm font-medium text-gray-700">
                {label}
                <input name={name} type={type} required className={`${inputClass} mt-1`} />
              </label>
            ))}
            <label className="block text-sm font-medium text-gray-700">
              {t.form.fields.size}
              <select name="size" required defaultValue="" className={`${inputClass} mt-1`}>
                <option value="" disabled />
                {t.form.sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-700">
              {t.form.fields.process}
              <textarea name="process" rows={3} className={`${inputClass} mt-1`} />
            </label>
            {error && (
              <p role="alert" className="flex items-center gap-2 text-sm text-red-600">
                <X className="h-4 w-4" aria-hidden="true" /> {t.form.required}
              </p>
            )}
            <button type="submit" className="btn-primary w-full px-8 py-4 text-base">
              {t.form.submit}
            </button>
            <p className="text-center text-xs text-gray-500">{t.form.privacy}</p>
            {sent && (
              <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
                {t.form.done}
              </p>
            )}
          </form>
        </div>
      </section>

      <Footer />

      {/* Botón fijo en celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-white/95 p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.1)] backdrop-blur md:hidden">
        <DiagnosticButton location="sticky_movil" label={t.navCta} className="w-full px-6 py-3" />
      </div>
    </div>
  );
};

export default Empresas;
