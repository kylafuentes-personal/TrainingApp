import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm, friendly brand palette.
        brand: {
          50: "#fff5ed",
          100: "#ffe8d4",
          200: "#ffcda8",
          300: "#ffab71",
          400: "#ff7d38",
          500: "#fb5a12",
          600: "#ec4008",
          700: "#c42d09",
          800: "#9c2510",
          900: "#7e2110",
        },
        paw: {
          50: "#f0f9f6",
          100: "#daf0e8",
          500: "#2fa27d",
          600: "#1f8163",
          700: "#1a6650",
        },
      },
      fontFamily: {
        sans: ["ui-rounded", "-apple-system", "Segoe UI", "Nunito", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(251, 90, 18, 0.25)",
      },
      keyframes: {
        ping2: {
          "0%": { transform: "scale(0.4)", opacity: "0.7" },
          "80%, 100%": { transform: "scale(2.4)", opacity: "0" },
        },
      },
      animation: {
        ping2: "ping2 3s cubic-bezier(0, 0, 0.2, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
