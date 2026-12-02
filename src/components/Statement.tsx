"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRange } from "@/lib/motion";
import { useMinWidth } from "@/lib/useMinWidth";

/**
 * "Do caos ao sistema" — cena ligada à rolagem.
 *
 * Fragmentos reais da rotina de uma empresa começam espalhados (reagindo ao mouse).
 * Ao rolar, cada um viaja até seu lugar num fluxo organizado, o rótulo do problema
 * vira a solução, uma linha laranja conecta tudo e a frase final se completa.
 *
 *  0.00–0.12  caos (parallax com o mouse)
 *  0.12–0.66  fragmentos se organizam (escalonados)
 *  0.38–0.68  problema → solução
 *  0.58–0.78  linha de conexão é desenhada
 *  0.74–0.86  "Fazer sentido como sistema integrado."
 */

type Pos = { x: number; y: number; r?: number };

const FRAGMENTS = [
  { problem: "Cliente esperando resposta", solution: "Resposta em minutos, 24h" },
  { problem: "Orçamento sem retorno", solution: "Follow-up automático" },
  { problem: "planilha_final_v3.xlsx", solution: "Dados num só lugar" },
  { problem: "Cada um faz de um jeito", solution: "Processo padronizado" },
  { problem: "Lead que esfriou", solution: "Funil acompanhado" },
  { problem: "Dono apagando incêndio", solution: "Equipe com rotina clara" },
  { problem: "Retrabalho", solution: "Fluxo único" },
  { problem: "Relatório no fim do mês", solution: "Números em tempo real" },
];

// Posições em % do palco. Profundidade (d) controla a intensidade do parallax.
const CHAOS_DESKTOP: (Pos & { d: number })[] = [
  { x: 16, y: 16, r: -9, d: 1.1 },
  { x: 72, y: 8, r: 7, d: 0.6 },
  { x: 45, y: 38, r: -5, d: 1.3 },
  { x: 88, y: 44, r: 12, d: 0.8 },
  { x: 22, y: 60, r: 6, d: 0.7 },
  { x: 62, y: 70, r: -10, d: 1.2 },
  { x: 36, y: 90, r: 9, d: 0.9 },
  { x: 84, y: 88, r: -6, d: 1 },
];
const ORDER_DESKTOP: Pos[] = [
  { x: 13, y: 36 },
  { x: 37.6, y: 36 },
  { x: 62.3, y: 36 },
  { x: 87, y: 36 },
  { x: 87, y: 72 },
  { x: 62.3, y: 72 },
  { x: 37.6, y: 72 },
  { x: 13, y: 72 },
];

const CHAOS_MOBILE: (Pos & { d: number })[] = [
  { x: 32, y: 8, r: -9, d: 1.1 },
  { x: 70, y: 19, r: 8, d: 0.6 },
  { x: 38, y: 32, r: -5, d: 1.3 },
  { x: 68, y: 45, r: 11, d: 0.8 },
  { x: 30, y: 56, r: 6, d: 0.7 },
  { x: 66, y: 68, r: -10, d: 1.2 },
  { x: 34, y: 80, r: 9, d: 0.9 },
  { x: 68, y: 92, r: -6, d: 1 },
];
const ORDER_MOBILE: Pos[] = [
  { x: 26, y: 14 },
  { x: 74, y: 14 },
  { x: 74, y: 38 },
  { x: 26, y: 38 },
  { x: 26, y: 62 },
  { x: 74, y: 62 },
  { x: 74, y: 86 },
  { x: 26, y: 86 },
];

/** Caminho serpentina passando pelas posições ordenadas, em px. */
const toPath = (pts: Pos[], w: number, h: number) =>
  pts.map((pt, i) => `${i ? "L" : "M"}${((pt.x / 100) * w).toFixed(1)} ${((pt.y / 100) * h).toFixed(1)}`).join(" ");

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Statement() {
  const reduce = useReducedMotion();
  return reduce ? <StaticStatement /> : <ChaosToSystem />;
}

function ChaosToSystem() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const desktop = useMinWidth(1024);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Tamanho do palco (px) para converter % em translate
  const W = useMotionValue(1200);
  const H = useMotionValue(500);
  const [size, setSize] = useState({ w: 1200, h: 500 });
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      W.set(width);
      H.set(height);
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  // Mouse normalizado (-1..1), suavizado por mola — só decorativo, só no caos
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18 });
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    rawX.set((e.clientX / window.innerWidth) * 2 - 1);
    rawY.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const hintOpacity = useRange(p, [0, 0.1], [1, 0]);
  const pathLength = useRange(p, [0.58, 0.78], [0, 1]);
  const guideOpacity = useRange(p, [0.5, 0.6], [0, 1]);
  const closingOpacity = useRange(p, [0.74, 0.86], [0, 1]);
  const closingY = useRange(p, [0.74, 0.86], [24, 0]);
  const flowOpacity = useRange(p, [0.78, 0.86], [0, 1]);

  const chaos = desktop ? CHAOS_DESKTOP : CHAOS_MOBILE;
  const order = desktop ? ORDER_DESKTOP : ORDER_MOBILE;
  const path = toPath(order, size.w, size.h);

  return (
    <section ref={ref} className="relative h-[300vh] bg-stone" onPointerMove={onPointerMove}>
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col">
        <div className="max-w-[1392px] w-full mx-auto px-6 md:px-12 pt-28 md:pt-32">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-muted border-b border-border-light pb-5 mb-8 md:mb-10">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-accent rounded-xs" />
              <span>03 / A DIFERENÇA</span>
            </span>
            <span className="hidden sm:inline font-mono">PENSAMENTO SISTÊMICO</span>
          </div>

          <h2 className="text-[1.9rem] sm:text-5xl lg:text-[clamp(2.6rem,6.4vh,4.4rem)] font-medium tracking-[-0.045em] leading-[1.06] text-ink max-w-5xl">
            Menos incêndio para apagar.
            <span className="block overflow-hidden pb-[0.12em]">
              <motion.span
                style={{ opacity: closingOpacity, y: closingY }}
                className="block serif-accent text-ink-subtle"
              >
                Mais tempo para fazer a empresa crescer.
              </motion.span>
            </span>
          </h2>
        </div>

        {/* Palco */}
        <div className="relative flex-1 max-w-[1392px] w-full mx-auto px-6 md:px-12 pb-10">
          <div ref={stageRef} className="relative h-full">
            {/* Trilho e linha de conexão */}
            <svg
              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              viewBox={`0 0 ${size.w} ${size.h}`}
              aria-hidden="true"
            >
              <motion.path
                d={path}
                fill="none"
                stroke="rgb(var(--ink-rgb) / 0.18)"
                strokeWidth={1}
                strokeDasharray="4 6"
                style={{ opacity: guideOpacity }}
              />
              <motion.path
                d={path}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
                style={{ pathLength }}
              />
            </svg>

            {/* Pulso de dados percorrendo o sistema já organizado */}
            <motion.span
              aria-hidden="true"
              style={{ opacity: flowOpacity, offsetPath: `path("${path}")` }}
              className="flow-pulse absolute left-0 top-0 w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_0_4px_rgb(var(--accent-rgb)/0.18),0_0_18px_rgb(var(--accent-rgb)/0.6)] pointer-events-none"
            />

            {FRAGMENTS.map((f, i) => (
              <Fragment
                key={`${desktop ? "d" : "m"}-${i}`}
                index={i}
                problem={f.problem}
                solution={f.solution}
                progress={p}
                chaos={chaos[i]}
                order={order[i]}
                W={W}
                H={H}
                mx={mx}
                my={my}
              />
            ))}

            <motion.p
              style={{ opacity: hintOpacity }}
              className="absolute inset-x-0 bottom-0 text-center font-mono text-[10px] font-bold tracking-[0.2em] text-ink-subtle uppercase"
            >
              Role para organizar ↓
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fragment({
  index,
  problem,
  solution,
  progress,
  chaos,
  order,
  W,
  H,
  mx,
  my,
}: {
  index: number;
  problem: string;
  solution: string;
  progress: MotionValue<number>;
  chaos: Pos & { d: number };
  order: Pos;
  W: MotionValue<number>;
  H: MotionValue<number>;
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) {
  // Cada fragmento tem sua janela — escalonamento não uniforme pela ordem do fluxo
  const start = 0.12 + index * 0.03;
  const travel = useRange(progress, [start, start + 0.3], [0, 1]);
  const labelStart = 0.38 + index * 0.028;
  const solved = useRange(progress, [labelStart, labelStart + 0.08], [0, 1]);

  const PARALLAX = 26;
  const x = useTransform([travel, W, mx] as MotionValue<number>[], ([t, w, m]: number[]) => {
    const e = easeInOut(t);
    const pct = chaos.x + (order.x - chaos.x) * e;
    return (pct / 100) * w + m * PARALLAX * chaos.d * (1 - e);
  });
  const y = useTransform([travel, H, my] as MotionValue<number>[], ([t, h, m]: number[]) => {
    const e = easeInOut(t);
    const pct = chaos.y + (order.y - chaos.y) * e;
    return (pct / 100) * h + m * PARALLAX * chaos.d * (1 - e);
  });
  const rotate = useTransform(travel, (t) => (chaos.r ?? 0) * (1 - easeInOut(t)));

  const problemOpacity = useTransform(solved, (v) => 1 - v);
  const problemFilter = useTransform(solved, (v) => `blur(${v * 2}px)`);
  const solutionFilter = useTransform(solved, (v) => `blur(${(1 - v) * 2}px)`);

  return (
    <motion.div style={{ x, y, rotate }} className="absolute left-0 top-0 will-change-transform">
      <div className="-translate-x-1/2 -translate-y-1/2 grid">
        {/* Problema */}
        <motion.div
          style={{ opacity: problemOpacity, filter: problemFilter }}
          className="[grid-area:1/1] flex items-center gap-2.5 bg-white border border-stone-line px-3 md:px-4 py-2 md:py-2.5 rounded-[2px] shadow-[0_10px_28px_-14px_rgba(20,21,20,0.35)]"
        >
          <span className="shrink-0 w-2 h-2 border border-accent rounded-[1px]" />
          <span className="text-[11px] md:text-[13px] font-medium text-ink-muted leading-tight max-w-[120px] md:max-w-none md:whitespace-nowrap">
            {problem}
          </span>
        </motion.div>

        {/* Solução */}
        <motion.div
          style={{ opacity: solved, filter: solutionFilter }}
          className="[grid-area:1/1] flex items-center gap-2.5 bg-ink px-3 md:px-4 py-2 md:py-2.5 rounded-[2px] shadow-[0_10px_28px_-14px_rgba(20,21,20,0.5)]"
        >
          <span className="shrink-0 w-2 h-2 bg-accent rounded-[1px]" />
          <span className="text-[11px] md:text-[13px] font-medium text-white leading-tight max-w-[120px] md:max-w-none md:whitespace-nowrap">
            {solution}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Versão sem movimento (prefers-reduced-motion): estado final organizado. */
function StaticStatement() {
  return (
    <section className="py-24 md:py-32 bg-stone border-y border-border-light">
      <div className="max-w-[1392px] mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-muted border-b border-border-light pb-5 mb-14">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-xs" />
            <span>03 / A DIFERENÇA</span>
          </span>
          <span className="hidden sm:inline font-mono">PENSAMENTO SISTÊMICO</span>
        </div>
        <h2 className="text-3xl sm:text-5xl lg:text-[4.4rem] font-medium tracking-[-0.05em] leading-[1.06] text-ink max-w-5xl mb-14">
          Menos incêndio para apagar. <br />
          <span className="serif-accent text-ink-subtle">Mais tempo para fazer a empresa crescer.</span>
        </h2>
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {FRAGMENTS.map((f) => (
            <li key={f.solution} className="flex items-center gap-2.5 bg-ink px-4 py-2.5 rounded-[2px] text-[13px] font-medium text-white">
              <span className="shrink-0 w-2 h-2 bg-accent rounded-[1px]" />
              {f.solution}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
