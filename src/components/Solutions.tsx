"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { useLenis } from "lenis/react";
import { useMinWidth } from "@/lib/useMinWidth";
import { AgentVisual, AutomationVisual, StrategyVisual, SystemsVisual } from "./solutions/visuals";

/**
 * Soluções — trilho horizontal fixo.
 * A rolagem vertical move os serviços para o lado; o card no centro ganha foco
 * (opacidade/escala) e sua mini-animação passa a rodar, mostrando o serviço funcionando.
 * Em telas menores ou com movimento reduzido, vira uma pilha vertical.
 */

const SOLUTIONS = [
  {
    num: "01",
    title: "Organização & Processos",
    description:
      "Antes de qualquer ferramenta, olhamos para a base: fluxos claros, papéis bem definidos e processos padronizados. É o que dá previsibilidade e controle sobre o resultado.",
    tag: "A BASE DE TUDO",
    highlight: "Controle da operação",
    Visual: StrategyVisual,
  },
  {
    num: "02",
    title: "Pentaminó Hub",
    description:
      "Nosso CRM para você começar organizado: todos os contatos num só lugar, atendimento automatizado com IA e follow-up que não depende da memória de ninguém. Os módulos se adaptam à sua empresa conforme ela cresce.",
    tag: "ATENDIMENTO QUE NÃO DEIXA VENDA ESCAPAR",
    highlight: "Nenhum cliente esquecido",
    Visual: AgentVisual,
  },
  {
    num: "03",
    title: "Automação de rotinas",
    description:
      "Aquilo que sua equipe faz à mão todo dia (copiar dados, enviar lembretes, atualizar planilhas) passa a acontecer sozinho, sem erro e sem atraso.",
    tag: "MENOS TAREFA REPETIDA",
    highlight: "Tempo de volta para a equipe",
    Visual: AutomationVisual,
  },
  {
    num: "04",
    title: "Clareza para decidir",
    description:
      "Painéis com os números que importam, atualizados em tempo real. E, quando a operação pede, sistemas próprios feitos sob medida.",
    tag: "NÚMEROS QUE MOSTRAM A VERDADE",
    highlight: "Decisão com dados",
    Visual: SystemsVisual,
  },
];

type Solution = (typeof SOLUTIONS)[number];

export function Solutions() {
  const reduce = useReducedMotion();
  const wide = useMinWidth(1024);
  if (reduce || !wide) return <SolutionsStack animated={!reduce} />;
  return <SolutionsRail />;
}

/* ───────────────────────────── Trilho (desktop) ───────────────────────────── */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function SolutionsRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ track: 0, vw: 1440, vh: 900 });
  const [activeIndex, setActiveIndex] = useState(-1);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setDims({ track: track.scrollWidth, vw: window.innerWidth, vh: window.innerHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const distance = Math.max(0, dims.track - dims.vw);
  const distanceMV = useMotionValue(distance);
  useEffect(() => distanceMV.set(distance), [distance, distanceMV]);

  const { scrollYProgress: p } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform([p, distanceMV] as MotionValue<number>[], ([v, d]: number[]) => -v * d);
  const progressScale = useTransform(p, (v) => v);

  // Navegação por teclado: ao focar um link de um card fora da tela, rola a página
  // até o ponto em que esse card fica centralizado (e desfaz a rolagem lateral
  // que o navegador aplica sozinho no contêiner fixo).
  const lenis = useLenis();
  const stickyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const reset = () => {
      if (el.scrollLeft !== 0) el.scrollLeft = 0;
    };
    el.addEventListener("scroll", reset);
    return () => el.removeEventListener("scroll", reset);
  }, []);
  const focusCard = (card: HTMLElement) => {
    const section = sectionRef.current;
    if (!section || !distance) return;
    const center = card.offsetLeft + card.offsetWidth / 2;
    const xTarget = Math.min(distance, Math.max(0, center - dims.vw / 2));
    const top = section.getBoundingClientRect().top + window.scrollY;
    const target = top + (xTarget / distance) * (section.offsetHeight - dims.vh);
    if (lenis) lenis.scrollTo(target, { duration: 0.8 });
    else window.scrollTo({ top: target });
  };

  return (
    <section
      id="solucoes"
      ref={sectionRef}
      className="relative bg-canvas"
      style={{ height: dims.track ? distance + dims.vh : "400vh" }}
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden flex flex-col pt-28 pb-8">
        {/* Folga à direita (paddingRight) para o último card parar centralizado */}
        <motion.div
          ref={trackRef}
          className="relative flex-1 min-h-0 flex items-stretch gap-6 w-max will-change-transform pl-[max(3rem,calc((100vw-1392px)/2+3rem))]"
          style={{ x, paddingRight: "calc((100vw - min(74vw, 1100px)) / 2)" }}
        >
          <Intro />
          {SOLUTIONS.map((s, i) => (
            <RailCard
              key={s.num}
              solution={s}
              trackX={x}
              vw={dims.vw}
              measureKey={dims.track}
              onActive={(on) => on && setActiveIndex(i)}
              onFocusCard={focusCard}
            />
          ))}
        </motion.div>

        {/* Progresso */}
        <div className="max-w-[1392px] w-full mx-auto px-12 pt-6 flex items-center gap-6">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink tabular-nums w-14">
            {activeIndex >= 0 ? SOLUTIONS[activeIndex].num : "00"} / 04
          </span>
          <div className="relative flex-1 h-px bg-border-light overflow-hidden">
            <motion.span style={{ scaleX: progressScale }} className="absolute inset-0 origin-left bg-accent" />
          </div>
          <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-ink-subtle uppercase">
            Role para explorar <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <div className="shrink-0 w-[min(32vw,460px)] flex flex-col justify-between pr-6">
      <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-ink-muted">
        <span className="w-1.5 h-1.5 bg-accent rounded-full" />
        <span>04 / O QUE FAZEMOS</span>
      </div>

      <div>
        <h2 className="text-[clamp(3rem,5.4vw,5.2rem)] font-medium tracking-[-0.05em] leading-[1] text-ink mb-8">
          Tecnologia com <br />
          <span className="serif-accent text-ink-subtle">propósito.</span>
        </h2>
        <p className="text-base text-ink-muted leading-relaxed max-w-xs">
          Cada frente resolve um problema que já custa dinheiro hoje.{" "}
          <span className="font-semibold text-ink">Você começa pelo que mais dói.</span>
        </p>
      </div>

      <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-ink-subtle uppercase">
        Inteligência em ação · 4 frentes
      </p>
    </div>
  );
}

function RailCard({
  solution,
  trackX,
  vw,
  measureKey,
  onActive,
  onFocusCard,
}: {
  solution: Solution;
  trackX: MotionValue<number>;
  vw: number;
  measureKey: number;
  onActive: (active: boolean) => void;
  onFocusCard: (card: HTMLElement) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const geo = useRef({ left: 0, width: 1 });
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);

  // Distância do centro do card ao centro da tela: 0 (em foco) → 1 (longe)
  const focus = useTransform(trackX, (xv) => {
    const c = geo.current.left + geo.current.width / 2 + xv;
    return Math.min(Math.abs(c - vw / 2) / (vw * 0.6), 1);
  });
  const opacity = useTransform(focus, (f) => 1 - f * 0.55);
  const scale = useTransform(focus, (f) => 1 - f * 0.05);

  const update = (f: number) => {
    const on = f < 0.4;
    if (activeRef.current === on) return;
    activeRef.current = on;
    setActive(on);
    onActive(on);
  };
  useMotionValueEvent(focus, "change", update);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    geo.current = { left: el.offsetLeft, width: el.offsetWidth };
    update(focus.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureKey, vw]);

  return (
    <motion.article
      ref={ref}
      style={{ opacity, scale }}
      onFocus={(e) => onFocusCard(e.currentTarget)}
      className="shrink-0 w-[min(74vw,1100px)] grid grid-cols-12 bg-paper border border-stone-line"
    >
      <CardText solution={solution} className="col-span-5 border-r border-stone-line" />
      <div className="col-span-7 p-4 xl:p-5 min-h-0">
        <solution.Visual active={active} />
      </div>
    </motion.article>
  );
}

function CardText({ solution, className = "" }: { solution: Solution; className?: string }) {
  return (
    <div className={`p-7 xl:p-10 flex flex-col justify-between gap-8 min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-4 font-mono text-[10px] font-bold tracking-[0.18em]">
        <span className="text-accent">{solution.num}</span>
        <span className="text-ink-subtle truncate">{solution.tag}</span>
      </div>

      <div>
        <h3 className="text-[clamp(2rem,3vw,3.1rem)] font-medium tracking-[-0.04em] leading-[1.02] text-ink mb-5">
          {solution.title}
        </h3>
        <p className="text-[15px] text-ink-muted leading-relaxed max-w-md">{solution.description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-stone-line">
        <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-ink">
          <span className="w-2 h-2 bg-accent" />
          {solution.highlight}
        </span>
        <Link
          href="#contato"
          className="group inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-ink pb-1 border-b border-stone-strong hover:text-accent hover:border-accent transition-colors"
        >
          Quero isso
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}

/* ───────────────────────── Pilha (mobile / reduzido) ───────────────────────── */

function SolutionsStack({ animated }: { animated: boolean }) {
  return (
    <section id="solucoes" className="py-24 md:py-32 bg-canvas">
      <div className="max-w-[1392px] mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-muted border-b border-border-light pb-5 mb-12">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-full" />
            <span>04 / O QUE FAZEMOS</span>
          </span>
          <span className="hidden sm:inline">INTELIGÊNCIA EM AÇÃO</span>
        </div>

        <h2 className="text-[2.6rem] sm:text-6xl font-medium tracking-[-0.05em] leading-[1.02] text-ink mb-6">
          Tecnologia com <span className="serif-accent text-ink-subtle">propósito.</span>
        </h2>
        <p className="text-base text-ink-muted leading-relaxed max-w-md mb-12">
          Cada frente resolve um problema que já custa dinheiro hoje.{" "}
          <span className="font-semibold text-ink">Você começa pelo que mais dói.</span>
        </p>

        <div className="flex flex-col gap-6">
          {SOLUTIONS.map((s) => (
            <StackCard key={s.num} solution={s} animated={animated} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StackCard({ solution, animated }: { solution: Solution; animated: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.55 });
  return (
    <article ref={ref} className="bg-paper border border-stone-line">
      <div className="aspect-[4/3] sm:aspect-[16/9] p-3 border-b border-stone-line">
        <solution.Visual active={animated && inView} />
      </div>
      <CardText solution={solution} />
    </article>
  );
}
