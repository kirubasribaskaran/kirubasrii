import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#050608",
        obsidian: "#0B0D12",
        slatePanel: "#11151E",
        cobalt: "#0047FF",
        acid: "#C6FF00",
      },
      fontFamily: {
        display: ["var(--font-syne)", "sans-serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        cobalt: "0 0 40px -10px rgba(0, 71, 255, 0.55)",
        acid: "0 0 30px -8px rgba(198, 255, 0, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
