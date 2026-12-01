import { useTransform, type MotionValue } from "framer-motion";

/**
 * Tokens de movimento da Pentaminó.
 * Fonte única para curvas, durações e molas — espelham as variáveis CSS
 * (--ease-out, --ease-in-out) definidas em globals.css.
 *
 * Regras (baseadas em emilkowalski/skills):
 * - Entrada/saída → EASE_OUT. Movimento/morph na tela → EASE_IN_OUT. Nunca ease-in.
 * - UI interativa < 300ms. Revelações editoriais (marketing) até ~600–700ms, uma única vez.
 * - Saída sempre mais rápida que a entrada.
 * - Animar apenas transform e opacity (clip-path como exceção pontual).
 */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export const DURATION = {
  press: 0.16,
  ui: 0.2,
  uiExit: 0.15,
  reveal: 0.7,
} as const;

/** Mola criticamente amortecida (sem quique) — padrão para reposicionamento. */
export const SPRING = { type: "spring", bounce: 0, duration: 0.5 } as const;

/** Configuração padrão para revelações ao entrar na viewport (dispara uma vez). */
export const VIEWPORT_ONCE = { once: true, margin: "-100px" } as const;

/**
 * Mapeia um trecho do progresso de rolagem [a, b] para [from, to], com clamp.
 *
 * Usa a forma de função do useTransform de propósito: o Motion 12 tenta acelerar
 * `useTransform(scrollYProgress, [..], [..])` via ScrollTimeline/ViewTimeline nativo,
 * e com faixas parciais os keyframes gerados voltam ao valor-base fora da faixa
 * (ex.: um rótulo que some em 0–5% reaparece depois). A forma de função não é acelerada.
 */
export function useRange(
  progress: MotionValue<number>,
  [a, b]: [number, number],
  [from, to]: [number, number]
) {
  return useTransform(progress, (v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return from + (to - from) * t;
  });
}
