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
        base: "#050607",
        panel: "#0B0D0F",
        raised: "#101315",
        overlay: "#15181B",
        mint: {
          DEFAULT: "#2DE3A0",
          soft: "#8FF5CE",
          deep: "#0FA672",
          ghost: "rgba(45,227,160,0.08)",
        },
        rose: {
          DEFAULT: "#F4697B",
          deep: "#B8404F",
          ghost: "rgba(244,105,123,0.08)",
        },
        ink: {
          DEFAULT: "#F2F4F3",
          dim: "#9BA3A6",
          faint: "#5C6467",
        },
      },
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      transitionTimingFunction: {
        fluid: "cubic-bezier(0.32, 0.72, 0, 1)",
        snap: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      boxShadow: {
        "inner-hairline": "inset 0 1px 0 0 rgba(255,255,255,0.06)",
        float: "0 24px 60px -24px rgba(0,0,0,0.7)",
        "mint-glow": "0 0 40px -8px rgba(45,227,160,0.35)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        marquee: "marquee 48s linear infinite",
        pulseDot: "pulseDot 2.2s cubic-bezier(0.32,0.72,0,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
