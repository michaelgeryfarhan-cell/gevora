import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1730",
        panel: "#111f3c",
        orange: "#ff7900",
        amber: "#ffad18",
      },
      boxShadow: {
        glow: "0 12px 45px rgba(255, 121, 0, .18)",
      },
    },
  },
  plugins: [],
};
export default config;
