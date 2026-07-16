import type { Config } from "tailwindcss";

/**
 * All colors map to CSS custom properties defined in src/styles/themes.css.
 * Switching themes only swaps the [data-theme="..."] block — no rebuild needed.
 */
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        "bg-secondary": "var(--bg-secondary)",
        border: "var(--border)",
        text: "var(--text)",
        "text-secondary": "var(--text-secondary)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-contrast": "var(--accent-contrast)",
        danger: "var(--danger)",
        like: "var(--like)",
        card: "var(--card)",
      },
      borderRadius: {
        theme: "var(--radius)",
        button: "var(--radius-button)",
      },
      fontFamily: {
        sans: ["var(--font-family)"],
      },
      maxWidth: {
        column: "600px",
      },
    },
  },
  plugins: [],
};
export default config;
