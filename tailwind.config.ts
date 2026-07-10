import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#0F4C3A",
          "primary-light": "#166B52",
          "primary-dark": "#0A3528",
          secondary: "#C97B36",
          accent: "#F2C94C",
          bg: "#F8F6F1",
          card: "#FFFDF9",
          text: "#2B2B2B",
          muted: "#6B7280",
        },
        severity: {
          critical: "#DC2626",
          high: "#EA580C",
          medium: "#CA8A04",
          low: "#64748B",
        },
        scope: {
          in: "#16A34A",
          out: "#DC2626",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        premium: "0 10px 40px -12px rgba(15, 76, 58, 0.18)",
        card: "0 2px 20px -8px rgba(43, 43, 43, 0.12)",
        glow: "0 0 0 1px rgba(15, 76, 58, 0.06), 0 12px 32px -8px rgba(15, 76, 58, 0.24)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #0F4C3A 0%, #166B52 100%)",
        "accent-gradient": "linear-gradient(135deg, #C97B36 0%, #F2C94C 100%)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
