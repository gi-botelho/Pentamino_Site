"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";

/**
 * Mini-animações que explicam cada serviço sem jargão.
 * Cada visual recebe `active`: só anima (e só roda loops) quando o card está em foco.
 * Fora de foco — ou com movimento reduzido — mostra o estado final, completo e legível.
 */

type VisualProps = { active: boolean };

const Frame = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="relative h-full w-full bg-canvas border border-stone-line overflow-hidden">
    <div className="absolute inset-0 architectural-grid opacity-60 pointer-events-none" />
    <span className="absolute top-3 left-3 z-10 font-mono text-[9px] font-bold tracking-[0.18em] text-ink-subtle uppercase">
      {label}
    </span>
    <div className="relative h-full w-full">{children}</div>
  </div>
);

/* ─────────────────────────── 01 · Estratégia ─────────────────────────── */

// Mesma estrutura de comandos (M + 3 C) para que o Motion interpole o "d".
const MESSY =
  "M40 130 C 90 20, 120 240, 160 118 C 200 0, 230 250, 260 142 C 290 40, 330 220, 360 130";
const CLEAN =
  "M40 130 C 80 130, 120 130, 160 130 C 193 130, 227 130, 260 130 C 293 130, 327 130, 360 130";
const STRATEGY_NODES = [
  { x: 40, messyY: 130, label: "Diagnóstico" },
  { x: 160, messyY: 118, label: "Redesenho" },
  { x: 260, messyY: 142, label: "Execução" },
  { x: 360, messyY: 130, label: "Resultado" },
];

export function StrategyVisual({ active }: VisualProps) {
  const [clean, setClean] = useState(true);

  useEffect(() => {
    if (!active) {
      setClean(true);
      return;
    }
    setClean(false);
    const t1 = setTimeout(() => setClean(true), 900);
    const loop = setInterval(() => {
      setClean(false);
      setTimeout(() => setClean(true), 1400);
    }, 5200);
    return () => {
      clearTimeout(t1);
      clearInterval(loop);
    };
  }, [active]);

  const tr = { duration: 1.2, ease: EASE_IN_OUT };

  return (
    <Frame label={clean ? "Depois · processo claro" : "Antes · operação emaranhada"}>
      <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <g transform="translate(0 20)">
        <motion.path
          initial={{ d: MESSY }}
          animate={{ d: clean ? CLEAN : MESSY }}
          transition={tr}
          fill="none"
          stroke={clean ? "var(--accent)" : "var(--ink-subtle)"}
          strokeWidth={2.5}
          strokeLinecap="round"
          style={{ transition: "stroke 600ms ease" }}
        />
        {STRATEGY_NODES.map((n, i) => {
          const last = i === STRATEGY_NODES.length - 1;
          return (
            <g key={n.label}>
              <motion.rect
                width={18}
                height={18}
                x={n.x - 9}
                initial={{ y: n.messyY - 9 }}
                animate={{ y: (clean ? 130 : n.messyY) - 9 }}
                transition={tr}
                className={last && clean ? "fill-accent" : "fill-ink"}
              />
              <motion.text
                x={n.x}
                y={166}
                textAnchor="middle"
                initial={{ opacity: 0 }}
                animate={{ opacity: clean ? 1 : 0 }}
                transition={{ duration: 0.4, delay: clean ? 0.7 + i * 0.08 : 0, ease: EASE_OUT }}
                className="fill-ink font-mono text-[10px] font-bold uppercase tracking-wider"
              >
                {n.label}
              </motion.text>
            </g>
          );
        })}
        </g>
      </svg>
    </Frame>
  );
}

/* ─────────────────────────── 02 · Agentes de IA ─────────────────────────── */

const CUSTOMER_1 = "Olá! Conseguem entregar 200 unidades até sexta?";
const AGENT_REPLY =
  "Conseguimos sim! Reservei o estoque e separei duas opções de frete. Posso agendar uma ligação com o comercial às 14h?";
const CUSTOMER_2 = "Pode agendar!";

export function AgentVisual({ active }: VisualProps) {
  // 0: vazio · 1: cliente · 2: digitando · 3: resposta (typewriter) · 4: cliente 2 · 5: CRM
  const [step, setStep] = useState(5);
  const [typed, setTyped] = useState(AGENT_REPLY.length);

  useEffect(() => {
    if (!active) {
      setStep(5);
      setTyped(AGENT_REPLY.length);
      return;
    }
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(() => !cancelled && fn(), ms));

    const run = () => {
      setStep(0);
      setTyped(0);
      at(300, () => setStep(1));
      at(1100, () => setStep(2));
      at(2300, () => {
        setStep(3);
        // Baseado em tempo decorrido: mantém o ritmo mesmo se o navegador atrasar timers
        const started = performance.now();
        const type = () => {
          const i = Math.floor((performance.now() - started) / 14);
          setTyped(Math.min(i, AGENT_REPLY.length));
          if (i < AGENT_REPLY.length) at(16, type);
          else {
            at(700, () => setStep(4));
            at(1500, () => setStep(5));
            at(5200, run);
          }
        };
        type();
      });
    };
    run();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [active]);

  const bubble = {
    initial: { opacity: 0, y: 8, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.3, ease: EASE_OUT },
  };

  return (
    <Frame label="Atendimento · 24h">
      <div className="absolute inset-0 pt-10 px-4 sm:px-6 pb-4 flex justify-center">
        <div className="w-full max-w-[420px] h-full flex flex-col bg-white/80 border border-stone-line shadow-[0_24px_48px_-28px_rgba(20,21,20,0.35)]">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-stone-line">
          <span className="w-7 h-7 bg-ink flex items-center justify-center">
            <span className="w-2.5 h-2.5 bg-accent" />
          </span>
          <div className="leading-tight">
            <p className="text-[12px] font-semibold text-ink">Agente de atendimento</p>
            <p className="text-[10px] text-ink-muted flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> online agora
            </p>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-end gap-2.5 p-4 text-[12px] sm:text-[13.5px] leading-snug overflow-hidden">
            <p className="self-center font-mono text-[9px] font-bold tracking-[0.16em] text-ink-subtle uppercase mb-auto">Hoje · 09:42</p>
          <AnimatePresence initial={false}>
            {step >= 1 && (
              <motion.div key="c1" {...bubble} className="self-end max-w-[78%] bg-canvas border border-stone-line px-3 py-2 text-ink">
                {CUSTOMER_1}
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="typing" {...bubble} exit={{ opacity: 0, transition: { duration: 0 } }} className="self-start bg-ink px-3 py-2.5 flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-white/70"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </motion.div>
            )}
            {step >= 3 && (
              <motion.div key="a1" {...bubble} className="self-start max-w-[85%] bg-ink text-white px-3 py-2">
                {AGENT_REPLY.slice(0, typed)}
                {typed < AGENT_REPLY.length && <span className="inline-block w-[2px] h-3 bg-accent ml-0.5 align-middle" />}
              </motion.div>
            )}
            {step >= 4 && (
              <motion.div key="c2" {...bubble} className="self-end bg-canvas border border-stone-line px-3 py-2 text-ink">
                {CUSTOMER_2}
              </motion.div>
            )}
            {step >= 5 && (
              <motion.div
                key="crm"
                {...bubble}
                className="self-center mt-1 flex items-center gap-2 font-mono text-[9.5px] font-bold tracking-[0.12em] uppercase text-ink border border-dashed border-accent/60 bg-accent/5 px-3 py-1.5"
              >
                <span className="w-2 h-2 bg-accent" />
                Lead qualificado · registrado no Pentaminó Hub
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── 03 · Automação ─────────────────────────── */

const INPUTS = [
  { label: "Formulário", y: 60 },
  { label: "WhatsApp", y: 130 },
  { label: "E-mail", y: 200 },
];
const OUTPUTS = [
  { label: "CRM", y: 60 },
  { label: "Planilha", y: 130 },
  { label: "Financeiro", y: 200 },
];
const HUB = { x: 200, y: 130 };
const curve = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;

export function AutomationVisual({ active }: VisualProps) {
  const [count, setCount] = useState(1284);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setCount((c) => c + 1), 650);
    return () => clearInterval(id);
  }, [active]);

  const inPaths = INPUTS.map((n) => curve(96, n.y, HUB.x - 24, HUB.y));
  const outPaths = OUTPUTS.map((n) => curve(HUB.x + 24, HUB.y, 304, n.y));

  return (
    <Frame label="Fluxo automatizado">
      <div className="absolute inset-0 flex flex-col">
        <svg viewBox="0 0 400 260" className="flex-1 w-full" aria-hidden="true">
          {[...inPaths, ...outPaths].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="rgb(var(--ink-rgb) / 0.22)" strokeWidth={1.5} />
          ))}

          {active &&
            [...inPaths, ...outPaths].map((d, i) => (
              <circle key={`p${i}`} r={3.5} className="fill-accent">
                <animateMotion
                  dur="1.6s"
                  repeatCount="indefinite"
                  begin={`${i < 3 ? i * 0.35 : 0.8 + (i - 3) * 0.35}s`}
                  path={d}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="spline"
                  keySplines="0.77 0 0.175 1"
                />
              </circle>
            ))}

          {INPUTS.map((n) => (
            <AppNode key={n.label} x={20} y={n.y} label={n.label} />
          ))}
          {OUTPUTS.map((n) => (
            <AppNode key={n.label} x={304} y={n.y} label={n.label} />
          ))}

          <rect x={HUB.x - 24} y={HUB.y - 24} width={48} height={48} className="fill-ink" />
          <rect x={HUB.x - 7} y={HUB.y - 7} width={14} height={14} className="fill-accent" />
        </svg>

        <div className="flex items-end justify-between gap-4 px-4 sm:px-6 pb-4">
          <div>
            <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-ink-subtle uppercase">
              Tarefas executadas hoje
            </p>
            <p className="text-3xl font-medium tracking-[-0.03em] text-ink tabular-nums">
              {count.toLocaleString("pt-BR")}
            </p>
          </div>
          <p className="font-mono text-[9px] font-bold tracking-[0.16em] text-ink-muted uppercase text-right">
            0 retrabalho
            <br />0 copia e cola
          </p>
        </div>
      </div>
    </Frame>
  );
}

function AppNode({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y - 13} width={76} height={26} className="fill-white stroke-stone-line" strokeWidth={1} />
      <text
        x={x + 38}
        y={y + 3.5}
        textAnchor="middle"
        className="fill-ink font-mono text-[9px] font-bold uppercase tracking-wide"
      >
        {label}
      </text>
    </g>
  );
}

/* ─────────────────────────── 04 · Sistemas ─────────────────────────── */

const BAR_SETS = [
  [38, 52, 44, 61, 57, 70, 66, 78, 72, 84, 80, 94],
  [42, 48, 55, 58, 63, 60, 71, 69, 80, 77, 88, 96],
  [35, 49, 51, 57, 66, 64, 73, 76, 74, 86, 90, 98],
];
const KPIS = [
  { label: "Receita do mês", value: 248, format: (v: number) => `R$ ${Math.round(v)}k` },
  { label: "Pedidos", value: 1284, format: (v: number) => Math.round(v).toLocaleString("pt-BR") },
  { label: "SLA no prazo", value: 98, format: (v: number) => `${Math.round(v)}%` },
];

export function SystemsVisual({ active }: VisualProps) {
  const [set, setSet] = useState(0);
  const [kpi, setKpi] = useState(KPIS.map((k) => k.value));

  useEffect(() => {
    if (!active) {
      setKpi(KPIS.map((k) => k.value));
      return;
    }
    const controls = KPIS.map((k, i) =>
      animate(k.value * 0.35, k.value, {
        duration: 1.4,
        delay: i * 0.12,
        ease: EASE_OUT,
        onUpdate: (v) => setKpi((prev) => prev.map((p, j) => (j === i ? v : p))),
      })
    );
    const id = setInterval(() => setSet((s) => (s + 1) % BAR_SETS.length), 2600);
    return () => {
      controls.forEach((c) => c.stop());
      clearInterval(id);
    };
  }, [active]);

  const bars = BAR_SETS[set];

  return (
    <Frame label="Painel · tempo real">
      <div className="absolute inset-0 pt-10 px-4 sm:px-6 pb-4 flex gap-4">
        {/* Sidebar */}
        <div className="hidden sm:flex flex-col gap-2.5 w-20 pt-1 border-r border-stone-line pr-4">
          <span className="w-6 h-6 bg-ink flex items-center justify-center mb-2">
            <span className="w-2 h-2 bg-accent" />
          </span>
          {[70, 52, 60, 44].map((w, i) => (
            <span key={i} className={`h-1.5 ${i === 0 ? "bg-ink" : "bg-ink/15"}`} style={{ width: `${w}%` }} />
          ))}
        </div>

        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="grid grid-cols-3 gap-2">
            {KPIS.map((k, i) => (
              <div key={k.label} className="bg-white border border-stone-line px-2.5 py-2 min-w-0">
                <p className="font-mono text-[8.5px] font-bold tracking-[0.1em] text-ink-subtle uppercase truncate">
                  {k.label}
                </p>
                <p className="text-base sm:text-xl font-medium tracking-[-0.03em] text-ink tabular-nums truncate">
                  {k.format(kpi[i])}
                </p>
              </div>
            ))}
          </div>

          <div className="flex-1 bg-white border border-stone-line p-3 flex flex-col min-h-0">
            <div className="flex items-center justify-between pb-2">
              <p className="font-mono text-[8.5px] font-bold tracking-[0.12em] text-ink-subtle uppercase">
                Pedidos por semana
              </p>
              <p className="font-mono text-[8.5px] font-bold tracking-[0.12em] text-accent uppercase">+23%</p>
            </div>
            <div className="flex-1 flex items-end gap-1.5 min-h-0">
              {bars.map((h, i) => (
                <motion.span
                  key={i}
                  className={`flex-1 origin-bottom ${i === bars.length - 1 ? "bg-accent" : "bg-ink/85"}`}
                  style={{ height: "100%" }}
                  initial={false}
                  animate={{ scaleY: h / 100 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.8, delay: i * 0.025 }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}
