/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a080a",
        surface: "#170f16",
        border: "#2a1a24",
        pink: "#FF2D95",
        pinkSoft: "#FF8FC7",
        text: "#F5EAF0",
        muted: "#9a8a92",
      },
    },
  },
  plugins: [],
};
