import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Pentaminó — Processos Inteligentes | Estratégia, IA e Automação",
  description:
    "Estratégia, inteligência artificial, automação e sistemas para empresas mais eficientes. A eficiência começa na estrutura.",
  keywords: [
    "inteligência artificial",
    "automação de processos",
    "estratégia operacional",
    "agentes de IA",
    "sistemas sob medida",
    "Pentaminó",
  ],
  authors: [{ name: "Pentaminó" }],
  icons: {
    icon: "/assets/favicon.png?v=4",
    shortcut: "/assets/favicon.png?v=4",
    apple: "/assets/favicon.png?v=4",
  },
  openGraph: {
    title: "Pentaminó | Processos Inteligentes",
    description: "A eficiência começa na forma como tudo se conecta.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  themeColor: "#121312",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${mono.variable} ${serif.variable}`}>
      <body className="antialiased min-h-screen flex flex-col bg-canvas text-ink">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:shadow-lg focus:outline-none"
        >
          Pular para o conteúdo
        </a>
        <MotionProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}
