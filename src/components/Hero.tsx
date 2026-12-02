"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { PENTAMINOES, bounds } from "@/lib/pentominoes";
import { IAMark } from "./IAMark";

const STAGE = 340; // Área útil do palco (px)
const CELL = 56; // Lado de cada quadrado
const STEP = 60; // Distância entre colunas/linhas (CELL + junta de 4px)
const GAP = STEP - CELL;
const AUTOPLAY_MS = 4500;

/**
 * Montagem inicial: as cinco peças começam soltas e se encaixam na estrutura P.
 * Atrasos não uniformes — a peça IA (índice 4) chega por último, como protagonista.
 */
const SCATTER = [
  { x: -150, y: -90, rotate: -14 },
  { x: 130, y: -120, rotate: 10 },
  { x: -110, y: 130, rotate: 8 },
  { x: 160, y: 80, rotate: -9 },
  { x: 30, y: 170, rotate: 18 },
];
const ASSEMBLY_START = 0.55;
const ASSEMBLY_DELAY = [0, 0.08, 0.15, 0.23, 0.42];
const ASSEMBLY_DONE_MS = 1900;

const HEADLINE = [
  { text: "Sua empresa está crescendo.", serif: false },
  { text: "Agora ela precisa de estrutura.", serif: true },
];

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageRef, { amount: 0.3 });

  useEffect(() => {
    const t = setTimeout(() => setAssembled(true), ASSEMBLY_DONE_MS);
    return () => clearTimeout(t);
  }, []);

  // Autoplay só depois da montagem, fora de interação e com o palco visível.
  // O timer reinicia a cada troca (manual ou automática), sincronizado com a barra de progresso.
  const autoplay = assembled && !paused && stageInView;
  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % PENTAMINOES.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [autoplay, index]);

  const current = PENTAMINOES[index];
  const b = bounds(current.coords);
  const offsetX = (STAGE - (b.width * STEP - GAP)) / 2 - b.minCol * STEP;
  const offsetY = (STAGE - (b.height * STEP - GAP)) / 2 - b.minRow * STEP;
  const counter = String(index + 1).padStart(2, "0");

  return (
    <section
      id="inicio"
      className="relative pt-12 md:pt-20 pb-6 md:pb-8 overflow-hidden bg-stone"
    >
      <div className="max-w-[1392px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          {/* Copy Principal */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ease: EASE_OUT, duration: 0.6 }}
              className="flex items-center gap-3 text-[11px] font-bold tracking-[0.2em] text-ink-muted uppercase mb-7"
            >
              <span className="w-2 h-2 bg-accent rounded-xs" />
              <span>Estratégia / IA / Automação</span>
            </motion.div>

            {/* Headline: cada linha sobe de dentro de uma máscara */}
            <h1 className="text-[2.4rem] sm:text-[3.4rem] lg:text-[clamp(3.2rem,4.5vw,4.4rem)] font-medium tracking-[-0.045em] leading-[1] text-ink mb-9">
              {HEADLINE.map((line, i) => (
                <span key={line.text} className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.1em]">
                  <motion.span
                    className={`block ${line.serif ? "serif-accent text-ink-subtle" : ""}`}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ ease: EASE_OUT, duration: 0.9, delay: 0.1 + i * 0.12 }}
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ease: EASE_OUT, duration: 0.6, delay: 0.42 }}
              className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl mb-10"
            >
              Receita que não sai do lugar, decisões tomadas no escuro, clientes que se perdem no
              caminho. A Pentaminó coloca ordem na casa, identifica conexões invisíveis e aplica
              inteligência artificial e tecnologia para transformar processos em resultados concretos.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ease: EASE_OUT, duration: 0.6, delay: 0.52 }}
              className="flex flex-wrap items-center gap-6 sm:gap-8"
            >
              <Link
                href="#contato"
                className="group inline-flex items-center justify-between gap-10 bg-ink hover:bg-accent text-white px-8 py-5 text-xs font-bold tracking-wider uppercase transition-[background-color,color,transform,box-shadow] duration-300 shadow-sm hover:shadow-lg hover:-translate-y-0.5"
              >
                <span>Quero um diagnóstico</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>

              <Link
                href="#metodo"
                className="group inline-flex items-center gap-3 text-xs font-bold tracking-wider uppercase text-ink pb-1 border-b border-stone-strong hover:border-accent hover:text-accent transition-colors"
              >
                <span>Como funciona</span>
                <ArrowDownRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </Link>
            </motion.div>
          </div>

          {/* Palco: as 12 estruturas */}
          <motion.div
            ref={stageRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ease: EASE_OUT, duration: 0.8, delay: 0.3 }}
            className="lg:col-span-5 w-full"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            {/* Meta */}
            <div className="flex items-baseline justify-between gap-4 pb-3 font-mono text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase">
              <span className="shrink-0 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-accent rounded-full animate-ping" />
                <span>Variação <span className="text-ink tabular-nums">{counter}</span> / 12</span>
              </span>
              <span className="truncate text-ink">
                <span className="text-accent">[{current.letter}]</span> {current.tag}
              </span>
            </div>

            {/* Prancha */}
            <div className="relative aspect-square bg-paper border border-stone-line overflow-hidden">
              <div className="absolute inset-0 architectural-grid opacity-70 pointer-events-none" />

              {/* Marcas de corte arquitetônicas */}
              <CropMarks />

              <span className="absolute top-3 left-3 text-[9px] font-mono font-bold tracking-wider text-ink-subtle">
                [Y · PROCESSO]
              </span>
              <span className="absolute bottom-3 right-3 text-[9px] font-mono font-bold tracking-wider text-ink-subtle">
                [X · MATRIZ]
              </span>

              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className="relative scale-[0.78] sm:scale-100"
                  style={{ width: STAGE, height: STAGE }}
                  aria-hidden="true"
                >
                  {current.coords.map((c, i) => {
                    const x = offsetX + c.col * STEP;
                    const y = offsetY + c.row * STEP;
                    const s = SCATTER[i];
                    const isAI = i === 4;
                    const enterDelay = ASSEMBLY_START + ASSEMBLY_DELAY[i];

                    return (
                      <motion.div
                        key={i}
                        initial={{ x: x + s.x, y: y + s.y, rotate: s.rotate, opacity: 0 }}
                        animate={{ x, y, rotate: 0, opacity: 1 }}
                        transition={
                          assembled
                            ? { type: "spring", bounce: 0.1, duration: 0.7, delay: i * 0.035 }
                            : {
                                type: "spring",
                                bounce: 0,
                                duration: 1.1,
                                delay: enterDelay,
                                opacity: { ease: EASE_OUT, duration: 0.4, delay: enterDelay },
                              }
                        }
                        style={{ width: CELL, height: CELL }}
                        className={`absolute left-0 top-0 rounded-[2px] flex items-center justify-center ${
                          isAI ? "bg-accent text-white shadow-[0_8px_24px_-8px_var(--accent-glow)]" : "bg-ink text-white/50"
                        }`}
                      >
                        {isAI ? (
                          <IAMark className="text-[24px]" />
                        ) : (
                          <span className="text-[10px] font-mono font-bold">{`0${i + 1}`}</span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Índice das 12 letras */}
            <div
              role="group"
              aria-label="Escolher estrutura"
              className="grid grid-cols-12 border-x border-b border-stone-line bg-paper/60"
            >
              {PENTAMINOES.map((p, i) => {
                const active = i === index;
                return (
                  <button
                    key={p.letter}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Estrutura ${p.letter}: ${p.tag.toLowerCase()}`}
                    onClick={() => setIndex(i)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setIndex(i);
                    }}
                    className={`relative h-11 font-mono text-[11px] font-bold border-l border-stone-line first:border-l-0 transition-colors duration-150 ${
                      active ? "text-accent bg-white" : "text-ink-subtle hover:text-ink"
                    }`}
                  >
                    {p.letter}
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-accent/20 overflow-hidden">
                        {autoplay ? (
                          <span
                            key={`${index}-progress`}
                            className="autoplay-progress block h-full bg-accent"
                            style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                          />
                        ) : (
                          <span className="block h-full bg-accent" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4">
              <p className="text-xs text-ink-muted leading-snug">
                <span className="font-semibold text-ink">5 quadrados idênticos.</span> 12 possibilidades
                estruturais.
              </p>
              <span className="hidden sm:inline font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                Explore as letras
              </span>
            </div>
          </motion.div>
        </div>

        {/* Rodapé da Hero */}
        <div className="mt-14 pt-6 border-t border-stone-line flex flex-col sm:flex-row items-center justify-between text-[10px] font-bold tracking-[0.16em] text-ink-subtle gap-4">
          <span>ORGANIZAÇÃO, PROCESSOS E TECNOLOGIA PARA EMPRESAS EM CRESCIMENTO</span>
          <span className="flex items-center gap-2">
            DESLIZE PARA EXPLORAR <span aria-hidden="true">↓</span>
          </span>
        </div>
      </div>
    </section>
  );
}

function CropMarks() {
  const base = "absolute w-3 h-3 border-ink/70 pointer-events-none";
  return (
    <>
      <span className={`${base} top-2 left-2 border-t border-l`} />
      <span className={`${base} top-2 right-2 border-t border-r`} />
      <span className={`${base} bottom-2 left-2 border-b border-l`} />
      <span className={`${base} bottom-2 right-2 border-b border-r`} />
    </>
  );
}
