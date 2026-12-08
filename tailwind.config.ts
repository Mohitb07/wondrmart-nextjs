import { nextui } from "@nextui-org/react";
import type { Config } from "tailwindcss";
import { BRAND_COLORS } from "./constants/theme";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./common/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "rgb(var(--brand-rgb) / <alpha-value>)",
          light: "rgb(var(--brand-light-rgb) / <alpha-value>)",
          "light-hover": "rgb(var(--brand-light-hover-rgb) / <alpha-value>)",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      maxWidth: {
        "8xl": "95rem",
      },
    },
  },
  darkMode: "class",
  plugins: [
    nextui({
      themes: {
        dark: {
          colors: {
            primary: {
              DEFAULT: "#fff",
              foreground: "#000",
            },
            focus: BRAND_COLORS.brand,
          },
        },
        light: {
          colors: {
            primary: {
              DEFAULT: BRAND_COLORS.brand,
              foreground: "#000",
            },
            focus: BRAND_COLORS.brand,
          },
        },
      },
    }),
    require("tailwind-scrollbar-hide"),
  ],
};
export default config;
