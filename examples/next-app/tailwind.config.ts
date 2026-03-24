import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./node_modules/mapglass/dist/**/*.{js,mjs,cjs}",
    "../../src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "marker-in": {
          "0%": { opacity: "0", transform: "scale(0.65)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "marker-in": "marker-in 220ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
