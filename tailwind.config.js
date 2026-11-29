/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        incognito: ["var(--incognito)"],
        inter: ["var(--inter)"],
      },
      colors: {
        "primary-color": "#33E092",
        "secondary-color": "#0CCE6B",
        "tertiary-color": "#16a34a",
        "primary-bg": "rgba(39, 39, 43, 0.4)",
        "secondary-bg": "rgba(250, 250, 250, 0.4)",
      },
      boxShadow: {
        "line-light": "rgba(17, 17, 26, 0.1) 0px 1px 0px",
        "line-dark": "rgb(29, 29, 32) 0px 1px 0px",
      },
      gridTemplateColumns: {
        custom: "1.2fr 1fr",
      },
      gridTemplateRows: {
        fit: "min-content 0fr",
        full: "min-content 1fr",
      },
      backgroundImage: {
        // Servido de public/ em vez do Cloudinary do autor do template
        noise: "url('/noise.png')",
      },
      backgroundPosition: {
        zero: "0 0",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(28px) scale(0.97)" },
          to: { opacity: "1", transform: "none" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        tap: {
          from: { opacity: "0.85", transform: "scale(0.2)" },
          to: { opacity: "0", transform: "scale(2.6)" },
        },
        // Parede de páginas do convite final: a coluna tem a lista duas vezes e sobe metade da altura.
        parede: {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(-50%)" },
        },
        // Barra de tempo dos depoimentos (como nos stories).
        encher: {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
        // Palavra que troca dentro de um título.
        troca: {
          from: { opacity: "0", transform: "translateY(0.35em)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        marquee: "marquee 45s linear infinite",
        rise: "rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
        blink: "blink 1s steps(1) infinite",
        // Espera a página "abrir" antes do toque; sem preenchimento para trás, o anel não aparece antes da hora.
        tap: "tap 0.75s ease-out 0.95s forwards",
        parede: "parede 60s linear infinite",
        encher: "encher 6.5s linear forwards",
        troca: "troca 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};
