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
        /* Logotip ranglaridan olingan palitra */
        brand: {
          /* MASTER TASK: asosiy brend rangi — chuqur zumrad #0F4C45 */
          50: "#eef6f4",
          100: "#d8ece8",
          200: "#b1d9d2",
          300: "#80bdb4",
          400: "#4d9d93",
          500: "#2a7f74",
          600: "#0f4c45",
          700: "#0d423c",
          800: "#0b3733",
          900: "#092d2a",
          950: "#051c1a",
        },
        aqua: {
          50: "#eef9fe",
          100: "#d6f1fc",
          200: "#b0e5fa",
          300: "#7ad4f5",
          400: "#3fc0ef",
          500: "#29abe2",
          600: "#0f8fc9",
          700: "#0d73a8",
          800: "#105f8b",
          900: "#124f73",
        },
        gold: {
          400: "#e8c268",
          500: "#d9a93f",
          600: "#bf8b27",
        },
        ink: "#1c1c1e",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Text",
          "SF Pro Display",
          "Helvetica Neue",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)",
        nav: "0 -1px 0 rgba(15,76,69,.14)",
        btn: "0 1px 2px rgba(0,113,188,.35), inset 0 1px 0 rgba(255,255,255,.22)",
      },
    },
  },
  plugins: [],
};

export default config;
