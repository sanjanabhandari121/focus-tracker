import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FAFBFA",
          dark: "#0B0F0D",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          dark: "#121714",
        },
        border: {
          DEFAULT: "#E7ECE8",
          dark: "#1E2621",
        },
        ink: {
          DEFAULT: "#101614",
          dark: "#EAF1EC",
        },
        muted: {
          DEFAULT: "#66756C",
          dark: "#8CA096",
        },
        brand: {
          50: "#F0FBF4",
          100: "#DBF4E3",
          200: "#B7E8C7",
          300: "#87D6A3",
          400: "#54BE7C",
          500: "#2E9F5B",
          600: "#1F7F47",
          700: "#1B653A",
          800: "#194F30",
          900: "#154029",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.15)", opacity: "0" },
          "100%": { transform: "scale(1.15)", opacity: "0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.35s ease-out",
        "scale-in": "scale-in 0.25s ease-out",
        "pulse-ring": "pulse-ring 2.2s cubic-bezier(0.3,0,0.6,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
