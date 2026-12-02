"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRange } from "@/lib/motion";
import { IAMark } from "./IAMark";

/**
 * "A IA se expande" — cena ligada à rolagem entre o Hero e o Manifesto.
 *
 * O quadrado aparece logo nas primeiras roladas depois do Hero e começa a crescer
 * enquanto ainda sobe com a página (sem "tempo morto"). Ele não é recortado pela
 * seção: transborda por cima do fim do Hero, e a tela já está coberta quando a cena fixa.
 *  0.00–0.27  o quadrado laranja "IA" cresce até cobrir a tela; 0.26–0.33 escurece;
 *  0.32–0.41  a seção escura (grade, topline) se revela;
 *  0.39–0.68  o manifesto acende palavra por palavra;
 *  0.68–0.84  parágrafo e assinatura entram; o restante é respiro.
 *
 * Só transform e opacity. Com "reduzir movimento", vira a seção estática.
 */

const SQUARE = 76;
/** Tamanho visual do "IA" no quadrado inicial. */
const LABEL_BASE = 40;
/** Tamanho real em que o "IA" é desenhado (e depois reduzido) — fica nítido ao crescer. */
const LABEL_PX = 520;
const EXPAND_END = 0.27;
/** Posição do quadrado na cena (% da altura) — alto, para surgir logo após o Hero. */
const SQUARE_TOP = 8;

const HEADLINE: { text: string; serif?: boolean }[] = [
  { text: "Ferramenta nenhuma resolve sozinha." },
  { text: "O que resolve é tudo funcionar junto.", serif: true },
];

const PARAGRAPH =
  "Crescer rápido deixa marcas: processos improvisados, informação espalhada, cada um fazendo de um jeito. É natural, e tem solução. Primeiro entendemos como sua operação funciona de verdade e damos estrutura ao que precisa. Aí sim a tecnologia passa a trabalhar a seu favor.";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function Manifesto() {
  const reduce = useReducedMotion();
  return reduce ? <StaticManifesto /> : <ExpandingManifesto />;
}

function ExpandingManifesto() {
  const ref = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.8", "end end"] });
  const { scrollY } = useScroll();

  // Geometria para posicionar a legenda (topo da seção no documento e altura da cena).
  // Começa "fora da tela" para nada aparecer antes da primeira medição.
  const sectionTop = useMotionValue(1e6);
  const panelH = useMotionValue(800);
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      const panel = panelRef.current;
      if (!el || !panel) return;
      sectionTop.set(el.getBoundingClientRect().top + window.scrollY);
      panelH.set(panel.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sectionTop, panelH]);

  // Escala necessária para o quadrado cobrir a diagonal da tela
  const cover = useMotionValue(60);
  useEffect(() => {
    const update = () => cover.set((Math.hypot(window.innerWidth, window.innerHeight) / SQUARE) * 2);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [cover]);

  // Crescimento exponencial: a percepção de velocidade fica constante
  const scale = useTransform([p, cover] as MotionValue<number>[], ([v, c]: number[]) =>
    Math.pow(c, clamp01(v / EXPAND_END))
  );
  const nightOverlay = useRange(p, [0.26, 0.33], [0, 1]);
  // "IA" cresce junto com o quadrado e só some quando a tela escurece
  const labelOpacity = useRange(p, [0.21, 0.27], [1, 0]);
  const labelScale = useTransform(scale, (s) => (s * LABEL_BASE) / LABEL_PX);
  // A legenda é "empurrada" pela borda do quadrado enquanto ele cresce (nunca fica
  // coberta) e some devagar, dando tempo de leitura.
  // Ela é `fixed` e toda a sua posição vem deste cálculo: se ela andasse com a página
  // e o JS só compensasse o crescimento, a compensação chegaria um quadro atrasada
  // em relação à rolagem e a legenda tremeria.
  const captionOpacity = useRange(p, [0.06, 0.15], [1, 0]);
  const captionY = useTransform(
    [scrollY, scale, sectionTop, panelH] as MotionValue<number>[],
    ([y, s, top, h]: number[]) => Math.max(0, top - y) + (h * SQUARE_TOP) / 100 + (s * SQUARE) / 2 + 26
  );

  const sceneOpacity = useRange(p, [0.32, 0.41], [0, 1]);
  const paragraphOpacity = useRange(p, [0.68, 0.78], [0, 1]);
  const paragraphY = useRange(p, [0.68, 0.78], [16, 0]);
  const signatureOpacity = useRange(p, [0.74, 0.84], [0, 1]);

  const words = HEADLINE.flatMap((line, li) =>
    line.text.split(" ").map((w) => ({ word: w, serif: !!line.serif, line: li }))
  );
  const WORDS_START = 0.39;
  const WORDS_END = 0.68;
  const step = (WORDS_END - WORDS_START) / words.length;

  return (
    <section id="visao" ref={ref} className="relative h-[260vh] bg-stone overflow-x-clip">
      <div ref={panelRef} className="sticky top-0 h-[100svh] bg-stone">
        {/* O quadrado IA */}
        <div
          className="absolute inset-x-0 flex justify-center -translate-y-1/2 pointer-events-none"
          style={{ top: `${SQUARE_TOP}%` }}
        >
          <div className="relative" style={{ width: SQUARE, height: SQUARE }}>
            <motion.div style={{ scale }} className="absolute inset-0 bg-accent will-change-transform">
              <motion.div style={{ opacity: nightOverlay }} className="absolute inset-0 bg-night" />
            </motion.div>
            {/* "IA" fica fora do quadrado: é desenhado grande (LABEL_PX) e reduzido,
                para continuar nítido enquanto cresce junto com o quadrado. */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.span
                style={{ scale: labelScale, opacity: labelOpacity, fontSize: LABEL_PX }}
                className="shrink-0 text-white leading-none"
              >
                <IAMark />
              </motion.span>
            </div>
          </div>
        </div>

        <motion.p
          style={{ opacity: captionOpacity, y: captionY }}
          className="fixed inset-x-0 top-0 pointer-events-none will-change-transform text-center whitespace-nowrap font-mono text-[10px] font-bold tracking-[0.2em] text-ink-muted uppercase"
        >
          A inteligência entra na estrutura
        </motion.p>

        {/* Cena escura */}
        <motion.div style={{ opacity: sceneOpacity }} className="absolute inset-0 text-canvas">
          <div className="absolute inset-0 architectural-grid-dark opacity-30 pointer-events-none" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[140px] pointer-events-none" />

          <div className="relative h-full max-w-[1392px] mx-auto px-6 md:px-12 pt-28 md:pt-32 pb-10 flex flex-col">
            <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-subtle border-b border-night-line pb-5">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-accent rounded-xs" />
                <span>01 / NOSSA VISÃO</span>
              </span>
              <span className="hidden sm:inline">O PENSAMENTO VEM PRIMEIRO</span>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 content-center">
              <div className="lg:col-span-4 flex items-center gap-4 text-[11px] font-bold tracking-[0.18em] text-fog-muted uppercase lg:pt-4 self-start">
                <div className="w-4 h-4 border border-accent/70 rotate-45" />
                <span>O que nos move</span>
              </div>

              <div className="lg:col-span-8 flex flex-col gap-7">
                <h2 className="text-[2.1rem] sm:text-5xl lg:text-[clamp(3rem,7.2vh,4.6rem)] font-medium tracking-[-0.04em] leading-[1.08] text-canvas">
                  {words.map((w, i) => (
                    <Word
                      key={i}
                      progress={p}
                      range={[WORDS_START + i * step, WORDS_START + (i + 1.6) * step]}
                      serif={w.serif}
                      breakBefore={i > 0 && words[i - 1].line !== w.line}
                    >
                      {w.word}
                    </Word>
                  ))}
                </h2>

                <motion.p
                  style={{ opacity: paragraphOpacity, y: paragraphY }}
                  className="text-base sm:text-xl text-fog leading-relaxed max-w-2xl font-light"
                >
                  {PARAGRAPH}
                </motion.p>

                <motion.div
                  style={{ opacity: signatureOpacity }}
                  className="flex items-center gap-4 text-[10px] font-mono tracking-[0.2em] text-ink-subtle pt-2"
                >
                  <div className="w-10 h-[1px] bg-accent" />
                  <span>CLAREZA · ESTRUTURA · RESULTADO</span>
                </motion.div>
              </div>
            </div>

            <motion.div
              style={{ opacity: signatureOpacity }}
              className="pt-5 border-t border-night-line flex items-center justify-between text-[10px] font-mono tracking-[0.16em] text-fog-dim"
            >
              <span>REORGANIZAR É ABRIR ESPAÇO PARA CRESCER.</span>
              <span className="text-accent text-sm">↗</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
  serif,
  breakBefore,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  serif: boolean;
  breakBefore: boolean;
}) {
  const opacity = useRange(progress, range, [0.14, 1]);
  return (
    <>
      {breakBefore && <br />}
      <motion.span
        style={{ opacity }}
        className={`inline-block mr-[0.24em] ${serif ? "serif-accent text-ink-subtle" : ""}`}
      >
        {children}
      </motion.span>
    </>
  );
}

/** Versão sem movimento (prefers-reduced-motion). */
function StaticManifesto() {
  return (
    <section id="visao" className="relative bg-night text-canvas pt-24 pb-28 overflow-hidden">
      <div className="absolute inset-0 architectural-grid-dark opacity-30 pointer-events-none" />
      <div className="relative max-w-[1392px] mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-ink-subtle border-b border-night-line pb-5 mb-16 md:mb-24">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-xs" />
            <span>01 / NOSSA VISÃO</span>
          </span>
          <span className="hidden sm:inline">O PENSAMENTO VEM PRIMEIRO</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 flex items-center gap-4 text-[11px] font-bold tracking-[0.18em] text-fog-muted uppercase">
            <div className="w-4 h-4 border border-accent/70 rotate-45" />
            <span>O que nos move</span>
          </div>
          <div className="lg:col-span-8 flex flex-col gap-8">
            <h2 className="text-4xl sm:text-6xl lg:text-[4.6rem] font-medium tracking-[-0.04em] leading-[1.08]">
              {HEADLINE[0].text} <br />
              <span className="serif-accent text-ink-subtle">{HEADLINE[1].text}</span>
            </h2>
            <p className="text-base sm:text-xl text-fog leading-relaxed max-w-2xl font-light">{PARAGRAPH}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
