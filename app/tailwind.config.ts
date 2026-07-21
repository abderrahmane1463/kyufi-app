import type { Config } from "tailwindcss";

// KYUFI brand tokens — sourced directly from docs/Brand-Guidelines.pdf
// (Charte graphique 2025). Do not add colors outside this palette;
// see README.md "Brand identity essentials" for the 60/30/10 usage rule.
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        // Primary — 60%
        "kyufi-pine": "#076640",
        "kyufi-red": "#c90010",
        "kyufi-white": "#ffffff",
        // Secondary — 30%
        "kyufi-yellow": "#ffd735",
        "kyufi-sky": "#6fd6e5",
        "kyufi-black": "#000000",
        // Accent — 10%
        "kyufi-raspberry": "#d1266f",
        "kyufi-lime": "#b7ca39",
        "kyufi-violet": "#431c76",
        // Semantic aliases used across the app
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        // IvyPresto is the charte graphique display face (titles/subtitles);
        // Raleway is body copy. Both self-hosted — see src/styles/fonts.css.
        display: ["IvyPresto", "Georgia", "serif"],
        body: ["Raleway", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        "confetti-fall": { "0%": { transform: "translateY(-10%) rotate(0deg)", opacity: "1" }, "100%": { transform: "translateY(110vh) rotate(720deg)", opacity: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 2s linear infinite",
        "confetti-fall": "confetti-fall 3.2s ease-in forwards",
      },
      boxShadow: {
        premium: "0 8px 30px -8px rgb(7 102 64 / 0.35)",
        "premium-lg": "0 20px 60px -12px rgb(7 102 64 / 0.45)",
      },
    },
  },
  plugins: [],
} satisfies Config;
