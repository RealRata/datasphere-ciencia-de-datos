import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1110",
        panel: "#111b19",
        line: "#24332f",
        mint: "#68e0b2",
      },
      boxShadow: { glow: "0 0 36px rgba(104,224,178,.10)" },
    },
  },
  plugins: [],
};

export default config;