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
          50: "#effaf8",
          100: "#d5f3ed",
          200: "#afe6db",
          300: "#79d2c1",
          400: "#43baa9",
          500: "#229d8f",
          600: "#117f74",
          700: "#0f6b63",
          800: "#105650",
          900: "#104843",
          950: "#082c2a",
        },
        aqua: {
          50: "#edfcf8",
          100: "#cff8eb",
          200: "#a1f0d8",
          300: "#67e4c2",
          400: "#2ed3a9",
          500: "#10b98f",
          600: "#079777",
          700: "#087962",
          800: "#0b604f",
          900: "#0a4e42",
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
