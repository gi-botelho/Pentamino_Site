"use client";

import { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLenis } from "lenis/react";
import { EASE_IN_OUT, EASE_OUT, useRange } from "@/lib/motion";
import { useMinWidth } from "@/lib/useMinWidth";
import { Plus, Minus } from "lucide-react";

/**
 * Método — uma linha terracota é desenhada pela rolagem e conecta as 4 etapas.
 * Desktop: cena fixa; cada etapa se abre quando a linha chega até ela (clicar leva até a etapa).
 * Mobile: lista aberta, a linha cresce acompanhando a leitura.
 * Movimento reduzido: o acordeão original, por clique.
 */

const STEPS = [
  {
    num: "01",
    name: "Enxergar",
    subtitle: "Diagnóstico Operacional",
    description:
      "Mapeamos sua operação atual com olhar cirúrgico: identificamos gargalos invisíveis, retrabalhos constantes e oportunidades de ouro que ferramentas isoladas não conseguem resolver.",
  },
  {
    num: "02",
    name: "Organizar",
    subtitle: "Arquitetura de Processos",
    description:
      "Repensamos a lógica dos fluxos de trabalho antes de automatizar. Desenhamos a estrutura ideal conectando pessoas, responsabilidades, dados e pontos de decisão.",
  },
  {
    num: "03",
    name: "Implementar",
    subtitle: "IA & Automação Aplicadas",
    description:
      "Conectamos agentes de inteligência artificial, automações robustas e sistemas sob medida diretamente onde geram o maior impacto imediato e redução de atrito.",
  },
  {
    num: "04",
    name: "Evoluir",
    subtitle: "Acompanhamento Contínuo",
    description:
      "Nenhuma operação é estática. Monitoramos os resultados, refinamos os modelos e ajustamos os fluxos continuamente para acompanhar o crescimento da sua empresa.",
  },
];

/** Trecho do progresso da seção em que a linha é desenhada (o resto é entrada/saída). */
const LINE_START = 0.05;
const LINE_END = 0.92;

export function Method() {
  const reduce = useReducedMotion();
  const wide = useMinWidth(1024);
  if (reduce) return <MethodAccordion />;
  if (!wide) return <MethodTimeline />;
  return <MethodPinned />;
}

/* ───────────────────────────── Partes comuns ───────────────────────────── */

function Topline({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-muted border-b border-border-light pb-5 ${className}`}
    >
      <span className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-accent rounded-full" />
        <span>02 / COMO PENSAMOS</span>
      </span>
      <span className="hidden sm:inline">UM MÉTODO, NÃO UMA FÓRMULA</span>
    </div>
  );
}

function Heading() {
  return (
    <>
      <h2 className="text-4xl sm:text-5xl lg:text-[clamp(3rem,4.4vw,4rem)] font-medium tracking-[-0.04em] leading-[1.08] text-ink mb-6">
        Primeiro, <span className="serif-accent text-ink-subtle">entender.</span> <br />
        Depois, transformar.
      </h2>
      <p className="text-base text-ink-muted leading-relaxed max-w-md">
        O melhor resultado não nasce da contratação de dezenas de ferramentas. Nasce de uma sequência lúcida e
        disciplinada de decisões estratégicas.
      </p>
    </>
  );
}

/**
 * Nó da etapa + trecho de linha que atravessa a linha da lista de cima a baixo
 * (na primeira etapa, começa no nó). `fill` vai de 0 a 1; `nodeRef` permite saber
 * quando a linha desenhada alcança o nó.
 */
function Rail({
  fill,
  reached,
  first,
  nodeTop,
  nodeRef,
}: {
  fill: MotionValue<number>;
  reached: boolean;
  first: boolean;
  nodeTop: string;
  nodeRef: React.RefObject<HTMLSpanElement | null>;
}) {
  const lineTop = first ? `calc(${nodeTop} + 6px)` : "0px";
  return (
    <div className="relative">
      <span className="absolute left-1/2 bottom-0 w-px bg-stone-line" style={{ top: lineTop }} />
      <motion.span
        style={{ scaleY: fill, top: lineTop }}
        className="absolute left-1/2 -ml-px bottom-0 w-[2px] origin-top bg-accent"
      />
      <span ref={nodeRef} className="absolute left-1/2 -ml-1.5 w-3 h-3" style={{ top: nodeTop }}>
        <span
          className={`absolute inset-0 rounded-[2px] border transition-[background-color,border-color,transform] duration-300 ease-out ${
            reached ? "bg-accent border-accent scale-100" : "bg-canvas border-stone-strong scale-75"
          }`}
        />
        {reached && <span className="absolute -inset-1.5 rounded-[3px] bg-accent/25 animate-ping" />}
      </span>
    </div>
  );
}

/** true quando o trecho desenhado (fill × altura da linha) já passou do centro do nó. */
function useReached(
  fill: MotionValue<number>,
  rowRef: React.RefObject<HTMLLIElement | null>,
  nodeRef: React.RefObject<HTMLSpanElement | null>,
  always = false
) {
  const [reached, setReached] = useState(always);
  useMotionValueEvent(fill, "change", (v) => {
    const row = rowRef.current;
    const node = nodeRef.current;
    if (!row || !node) return;
    const r = always || v * row.offsetHeight >= node.offsetTop + 6;
    setReached((cur) => (cur === r ? cur : r));
  });
  return reached;
}

function StepHeader({ step, open, interactive }: { step: (typeof STEPS)[number]; open: boolean; interactive: boolean }) {
  return (
    <div className="flex items-center justify-between gap-6 w-full">
      <div>
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-xs font-bold tracking-widest text-accent">{step.num}</span>
          <h3
            className={`text-2xl sm:text-3xl font-medium tracking-[-0.03em] transition-colors duration-300 ${
              open ? "text-ink" : "text-ink-subtle"
            } ${interactive ? "group-hover:text-accent" : ""}`}
          >
            {step.name}
          </h3>
        </div>
        <span className="block mt-1 pl-[2.1rem] text-[11px] font-mono tracking-wider text-ink-muted uppercase">
          {step.subtitle}
        </span>
      </div>
      {interactive && (
        <span
          className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
            open ? "border-accent text-accent" : "border-border-light text-ink group-hover:border-accent group-hover:text-accent"
          }`}
        >
          {open ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </span>
      )}
    </div>
  );
}

/* ───────────────────────────── Desktop: cena fixa ───────────────────────────── */

function MethodPinned() {
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const [active, setActive] = useState(0);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const line = useRange(p, [LINE_START, LINE_END], [0, 1]);

  useMotionValueEvent(line, "change", (v) => {
    const i = Math.min(STEPS.length - 1, Math.floor(v * STEPS.length));
    setActive((cur) => (cur === i ? cur : i));
  });

  // Clicar numa etapa rola até o ponto em que a linha a alcança.
  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = el.offsetHeight - window.innerHeight;
    const target = top + scrollable * (LINE_START + (LINE_END - LINE_START) * ((i + 0.2) / STEPS.length));
    if (lenis) lenis.scrollTo(target, { duration: 1.1 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <section id="metodo" ref={ref} className="relative h-[340vh] bg-canvas">
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center pt-20">
        <div className="max-w-[1392px] w-full mx-auto px-12">
          <Topline className="mb-10 xl:mb-14" />

          <div className="grid grid-cols-12 gap-20 items-start">
            <div className="col-span-5">
              <Heading />
              <BigCounter index={active} />
            </div>

            <ol className="col-span-7 border-t border-border-light">
              {STEPS.map((step, i) => (
                <PinnedStep key={step.num} step={step} index={i} line={line} open={active === i} onSelect={goTo} />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function PinnedStep({
  step,
  index,
  line,
  open,
  onSelect,
}: {
  step: (typeof STEPS)[number];
  index: number;
  line: MotionValue<number>;
  open: boolean;
  onSelect: (i: number) => void;
}) {
  const n = STEPS.length;
  const rowRef = useRef<HTMLLIElement>(null);
  const nodeRef = useRef<HTMLSpanElement>(null);
  const fill = useTransform(line, (v) => Math.min(1, Math.max(0, v * n - index)));
  const reached = useReached(fill, rowRef, nodeRef, index === 0);
  const wideXl = useMinWidth(1280);

  return (
    <li ref={rowRef} className="grid grid-cols-[2.5rem_1fr] border-b border-border-light">
      {/* nó alinhado ao centro do título: padding do botão + meia linha do h3 − meio nó */}
      <Rail fill={fill} reached={reached} first={index === 0} nodeTop={wideXl ? "2.25rem" : "2rem"} nodeRef={nodeRef} />
      <div>
        <button
          type="button"
          onClick={() => onSelect(index)}
          aria-expanded={open}
          className="group w-full py-5 xl:py-6 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          <StepHeader step={step} open={open} interactive />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { ease: EASE_IN_OUT, duration: 0.5 },
                opacity: { ease: EASE_OUT, duration: 0.3, delay: 0.1 },
              }}
              className="overflow-hidden"
            >
              <p className="pb-6 xl:pb-8 pl-[2.1rem] pr-12 text-base text-ink-muted leading-relaxed max-w-xl">
                {step.description}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** Número grande da etapa atual, que "rola" ao trocar. */
function BigCounter({ index }: { index: number }) {
  const step = STEPS[index];
  return (
    <div className="mt-12 xl:mt-16 flex items-end gap-5" aria-hidden>
      <span className="relative block overflow-hidden h-[clamp(5rem,8vw,7.5rem)] leading-none">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={step.num}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ ease: EASE_IN_OUT, duration: 0.6 }}
            className="block text-[clamp(5rem,8vw,7.5rem)] font-medium tracking-[-0.06em] leading-none text-ink tabular-nums"
          >
            {step.num}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="pb-3 flex flex-col gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
        <span className="text-ink-subtle">/ 04</span>
        <span className="relative block overflow-hidden h-[1.2em]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={step.name}
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              exit={{ y: "-110%" }}
              transition={{ ease: EASE_IN_OUT, duration: 0.5 }}
              className="block text-accent"
            >
              {step.name}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </div>
  );
}

/* ───────────────────────────── Mobile: linha do tempo ───────────────────────────── */

function MethodTimeline() {
  return (
    <section id="metodo" className="py-24 md:py-32 bg-canvas relative">
      <div className="max-w-[1392px] mx-auto px-6 md:px-12">
        <Topline className="mb-12" />
        <div className="mb-12">
          <Heading />
        </div>
        <ol className="border-t border-border-light">
          {STEPS.map((step, i) => (
            <TimelineStep key={step.num} step={step} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function TimelineStep({ step, index }: { step: (typeof STEPS)[number]; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  // A linha acompanha o ponto de leitura (60% da altura da tela).
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.6"] });
  const fill = useTransform(scrollYProgress, (v) => Math.min(1, Math.max(0, v)));
  const textOpacity = useTransform(scrollYProgress, (v) => 0.35 + 0.65 * Math.min(1, Math.max(0, v / 0.12)));
  const nodeRef = useRef<HTMLSpanElement>(null);
  const reached = useReached(fill, ref, nodeRef);
  const sm = useMinWidth(640);

  return (
    <li ref={ref} className="grid grid-cols-[2rem_1fr] border-b border-border-light">
      <Rail fill={fill} reached={reached} first={index === 0} nodeTop={sm ? "2.5rem" : "2.375rem"} nodeRef={nodeRef} />
      <motion.div style={{ opacity: textOpacity }} className="py-7">
        <StepHeader step={step} open={reached} interactive={false} />
        <p className="mt-4 pl-[2.1rem] text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
          {step.description}
        </p>
      </motion.div>
    </li>
  );
}

/* ───────────────────────────── Movimento reduzido ───────────────────────────── */

function MethodAccordion() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="metodo" className="py-24 md:py-32 bg-canvas relative">
      <div className="max-w-[1392px] mx-auto px-6 md:px-12">
        <Topline className="mb-16" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <Heading />
          </div>
          <div className="lg:col-span-7 border-t border-border-light divide-y divide-border-light">
            {STEPS.map((step, idx) => {
              const isOpen = activeStep === idx;
              return (
                <div key={step.num}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(isOpen ? -1 : idx)}
                    className="group w-full py-8 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                    aria-expanded={isOpen}
                  >
                    <StepHeader step={step} open={isOpen} interactive />
                  </button>
                  {isOpen && (
                    <p className="pb-8 pl-[2.1rem] pr-6 text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
                      {step.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
