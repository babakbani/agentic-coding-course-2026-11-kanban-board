// `blue` and `indigo` are the app's accent colours. They read CSS variables
// set per colour scheme in src/app/color-schemes.css, so every `bg-blue-600`,
// `ring-blue-500` etc. follows the scheme chosen in Settings.
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const fromVars = (name) =>
  Object.fromEntries(
    SHADES.map((s) => [s, `rgb(var(--${name}-${s}) / <alpha-value>)`])
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: fromVars("blue"),
        indigo: fromVars("indigo"),
        brand: {
          blue: "#3B82F6",
          "dark-blue": "#1E40AF",
          gray: "#6B7280",
        },
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)",
        "card-hover":
          "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};
