"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/**
 * Rolagem com inércia (Lenis). É a base da sensação de fluidez do site:
 * as cenas ligadas à rolagem (useScroll do Motion) leem a rolagem nativa,
 * então funcionam sem integração extra.
 *
 * - `anchors`: links "#secao" rolam suavemente, descontando o header fixo.
 * - Quem ativou "reduzir movimento" recebe rolagem 1:1 (respectReducedMotion, padrão do Lenis).
 * - Áreas com rolagem própria (ex.: mensagens do chat) usam `data-lenis-prevent`.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        wheelMultiplier: 1,
        anchors: { offset: -96 },
        stopInertiaOnNavigate: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
