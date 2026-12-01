/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // `hover:` só se aplica em dispositivos com hover real (evita hover "grudado" no toque)
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--canvas-rgb) / <alpha-value>)",
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink-rgb) / <alpha-value>)",
          muted: "var(--ink-muted, #686a64)",
          subtle: "var(--ink-subtle, #93968e)",
        },
        border: {
          light: "var(--border-light, #d8d8d1)",
          dark: "var(--border-dark, #3d3e3b)",
        },
        stone: {
          DEFAULT: "var(--stone)",
          soft: "var(--stone-soft)",
          line: "var(--stone-line)",
          strong: "var(--stone-strong)",
        },
        night: {
          DEFAULT: "rgb(var(--night-rgb) / <alpha-value>)",
          raised: "var(--night-raised)",
          line: "var(--night-line)",
          field: "var(--night-field)",
        },
        fog: {
          DEFAULT: "var(--fog)",
          muted: "var(--fog-muted)",
          dim: "var(--fog-dim)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)", // Cobre arquitetural de alto impacto
          hover: "var(--accent-hover, #bf4321)",
          light: "var(--accent-light, #faece7)",
          glow: "rgba(217, 83, 47, 0.25)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        xs: "2px",
      },
      backdropBlur: {
        xs: "2px",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.23, 1, 0.32, 1)",
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
    },
  },
  plugins: [],
};
