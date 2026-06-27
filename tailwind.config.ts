import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

/**
 * Design system: monospace, high-contrast black/white with a single green
 * accent (#1BD96A), sharp corners (no radius), no shadows. CSS variables are
 * space-separated RGB channels so we can drive Tailwind's `<alpha-value>`.
 */
const rgb = (token: string) => `rgb(var(--${token}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        background: rgb("background"),
        foreground: rgb("foreground"),
        border: rgb("border"),
        ring: rgb("ring"),
        card: {
          DEFAULT: rgb("card"),
          foreground: rgb("card-foreground"),
        },
        muted: {
          DEFAULT: rgb("muted"),
          foreground: rgb("muted-foreground"),
        },
        primary: {
          DEFAULT: rgb("primary"),
          foreground: rgb("primary-foreground"),
        },
        accent: {
          DEFAULT: rgb("accent"),
          foreground: rgb("accent-foreground"),
        },
        destructive: {
          DEFAULT: rgb("destructive"),
          foreground: rgb("destructive-foreground"),
        },
      },
      borderRadius: {
        none: "0",
        DEFAULT: "0",
        sm: "0",
        md: "0",
        lg: "0",
        full: "9999px",
      },
      fontFamily: {
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Consolas",
          "monospace",
        ],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(3px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-bar": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.18s ease-out both",
        "pulse-bar": "pulse-bar 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
