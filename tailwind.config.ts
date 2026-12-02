import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
      },
      colors: {
        ink: "#17211f",
        muted: "#75817d",
        canvas: "#f5f7f5",
        brand: "#176b55",
        "brand-soft": "#e7f2ed",
        line: "#e8ece9",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(25, 45, 38, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;