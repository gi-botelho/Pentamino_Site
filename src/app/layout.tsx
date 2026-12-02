import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";
import { SITE } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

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
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  keywords: [
    "organização de processos",
    "consultoria de processos",
    "automação de atendimento",
    "atendimento automatizado WhatsApp",
    "CRM para pequenas empresas",
    "automação de processos",
    "inteligência artificial para empresas",
    "consultoria empresarial Leopoldina",
    "Zona da Mata mineira",
    "Juiz de Fora",
    "Cataguases",
    "Muriaé",
    "Pentaminó",
    "Pentaminó Hub",
  ],
  authors: [{ name: "Pentaminó" }],
  alternates: { canonical: "/" },
  icons: {
    icon: "/assets/favicon.png?v=4",
    shortcut: "/assets/favicon.png?v=4",
    apple: "/assets/favicon.png?v=4",
  },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: "/",
    siteName: SITE.name,
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

/** "Ficha" da empresa para o Google (dados estruturados schema.org). */
const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/assets/Pentamino_Logo_Principal_Preto_Transparente.png`,
  image: `${SITE.url}/opengraph-image`,
  description: SITE.description,
  slogan: SITE.tagline,
  telephone: SITE.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.state,
    addressCountry: "BR",
  },
  areaServed: [
    ...SITE.nearbyCities.map((name) => ({ "@type": "City", name: `${name}, MG` })),
    { "@type": "AdministrativeArea", name: "Zona da Mata Mineira" },
    { "@type": "Country", name: "Brasil" },
  ],
  sameAs: [...SITE.social],
  knowsAbout: [
    "Organização e padronização de processos",
    "Automação de atendimento",
    "CRM",
    "Inteligência artificial aplicada a negócios",
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <MotionProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </MotionProvider>
        {/* Vercel Web Analytics: visitas, páginas e origem do tráfego, sem cookies (dispensa aviso LGPD) */}
        <Analytics />
      </body>
    </html>
  );
}
