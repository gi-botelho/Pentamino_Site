/**
 * Marca "IA" — serifada itálica da marca, encorpada para não parecer "magrinha":
 *  - espaço entre o I e o A (só entre as letras, sem deslocar a centralização);
 *  - letras um pouco mais largas e baixas (scale 1.12 × 0.94);
 *  - contorno fino da própria cor, que engrossa o traço da Instrument Serif (que só tem peso 400).
 * Para voltar ao "IA" simples, basta trocar este componente por <span className="font-serif italic">IA</span>.
 */
export function IAMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block font-serif italic leading-none whitespace-nowrap ${className}`}
      style={{ transform: "scale(1.12, 0.94)", WebkitTextStroke: "0.022em currentColor", paddingRight: "0.04em" }}
    >
      <span style={{ marginRight: "0.09em" }}>I</span>A
    </span>
  );
}
