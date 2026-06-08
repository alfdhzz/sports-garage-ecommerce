import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        lux: {
          black: "#050505",
          dark: "#111111",
          gold: "#cda052",
          "gold-hover": "#b58941",
          gray: "#8a8a8a",
          "light-gray": "#d1d1d1"
        }
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 24px 80px rgba(0, 0, 0, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
