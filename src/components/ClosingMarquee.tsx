"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/**
 * Fechamento — "Vamos conversar ↗" em escala gigante, correndo pela tela.
 * A velocidade da rolagem acelera a faixa, inverte o sentido quando se rola para cima
 * e inclina as letras; com o cursor em cima, ela desacelera e convida ao clique.
 * Leva direto ao formulário logo abaixo.
 */

const COPIES = 4;
/** Velocidade-base: % da faixa (uma cópia = 100/COPIES %) por segundo. */
const BASE_SPEED = 2.2;

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

export function ClosingMarquee() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const inView = useInView(ref, { margin: "200px 0px" });

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothV = useSpring(velocity, { damping: 50, stiffness: 400 });
  const hover = useSpring(1, { damping: 30, stiffness: 200 });
  const skewX = useTransform(smoothV, (v) => Math.max(-9, Math.min(9, -v / 260)));
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const v = smoothV.get();
    if (v < -40) dir.current = -1;
    else if (v > 40) dir.current = 1;
    const boost = Math.min(7, Math.abs(v) / 450);
    const move = dir.current * BASE_SPEED * (1 + boost) * hover.get() * (Math.min(delta, 64) / 1000);
    baseX.set(baseX.get() - move);
  });

  const x = useTransform(baseX, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  return (
    <section aria-label="Vamos conversar" className="relative bg-night text-canvas pt-24 md:pt-32 overflow-hidden">
      <div className="max-w-[1392px] mx-auto px-6 md:px-12 flex items-center justify-between gap-6 text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-ink-subtle mb-8 md:mb-10">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-accent rounded-full" />
          Pronto para o próximo passo?
        </span>
        <span className="hidden sm:inline">Clique ou role ↓</span>
      </div>

      <Link
        ref={ref}
        href="#contato"
        aria-label="Vamos conversar — ir para o formulário de contato"
        onPointerEnter={(e) => e.pointerType === "mouse" && hover.set(0.22)}
        onPointerLeave={() => hover.set(1)}
        className="group block border-y border-night-line py-5 md:py-8 focus:outline-none focus-visible:bg-night-raised"
      >
        {reduce ? (
          <div className="max-w-[1392px] mx-auto px-6 md:px-12">
            <Phrase />
          </div>
        ) : (
          <motion.div style={{ x, skewX }} className="flex w-max will-change-transform" aria-hidden>
            {Array.from({ length: COPIES }, (_, i) => (
              <Phrase key={i} />
            ))}
          </motion.div>
        )}
      </Link>
    </section>
  );
}

function Phrase() {
  return (
    <span className="flex items-center shrink-0 whitespace-nowrap pr-[0.35em] text-[clamp(4.25rem,13vw,12.5rem)] font-medium tracking-[-0.055em] leading-[1.02]">
      <span className="text-canvas">Vamos</span>
      <span className="serif-accent text-accent ml-[0.22em] pr-[0.06em]">conversar</span>
      <ArrowUpRight
        strokeWidth={1.25}
        className="w-[0.78em] h-[0.78em] text-canvas ml-[0.08em] transition-transform duration-300 ease-out group-hover:translate-x-[0.06em] group-hover:-translate-y-[0.06em]"
      />
      <span className="ml-[0.45em] w-[0.16em] h-[0.16em] bg-accent rounded-[2px]" />
    </span>
  );
}
