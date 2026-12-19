import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9ebff",
          200: "#bcdcff",
          300: "#8ec6ff",
          400: "#59a5ff",
          500: "#3385ff",
          600: "#1b64f5",
          700: "#144de1",
          800: "#1740b6",
          900: "#193a8f",
          950: "#142457",
        },
        aqua: {
          50: "#edfffb",
          100: "#c6fff4",
          200: "#8dffea",
          300: "#4dfada",
          400: "#16e5c6",
          500: "#00c9ad",
          600: "#00a28e",
          700: "#018174",
          800: "#06665e",
          900: "#0a554e",
        },
        gold: {
          400: "#e8c268",
          500: "#d9a93f",
          600: "#bf8b27",
        },
        ink: "#0e2233",
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(14,34,51,.08), 0 8px 24px -12px rgba(14,34,51,.18)",
        nav: "0 -6px 24px -12px rgba(14,34,51,.35)",
      },
    },
  },
  plugins: [],
};

export default config;
