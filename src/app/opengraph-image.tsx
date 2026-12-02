import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Imagem que aparece quando o link do site é compartilhado (WhatsApp, LinkedIn…). */
export const alt = "Pentaminó — Sua empresa está crescendo. Agora ela precisa de estrutura.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/assets/pentamino-logo-branco.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#121312",
          color: "#f4f3ef",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={300} height={72} alt="" />
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ width: 28, height: 28, background: "#f4f3ef" }} />
            <div style={{ width: 28, height: 28, background: "#f4f3ef" }} />
            <div style={{ width: 28, height: 28, background: "#e05326" }} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05 }}>
            Sua empresa está crescendo.
          </div>
          <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05, color: "#e05326" }}>
            Agora ela precisa de estrutura.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            color: "#aeb2a9",
            borderTop: "1px solid #2a2c28",
            paddingTop: 28,
          }}
        >
          <span>Processos · Automação · IA</span>
          <span>pentamino.com.br</span>
        </div>
      </div>
    ),
    size
  );
}
