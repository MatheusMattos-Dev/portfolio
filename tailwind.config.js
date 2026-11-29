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
        // A página rolando dentro do celular do convite final: desce um toque de dedo, para, desce outro.
        // As porcentagens são da altura da captura (3 telas); a tela mostra 31% dela por vez.
        rolar: {
          "0%, 7%": { transform: "translateY(0)" },
          "17%, 30%": { transform: "translateY(-15%)" },
          "40%, 53%": { transform: "translateY(-31%)" },
          "63%, 76%": { transform: "translateY(-47%)" },
          "86%, 94%": { transform: "translateY(-62%)" },
          "100%": { transform: "translateY(0)" },
        },
        flutua: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        // Cenas do "Como funciona" (todas partem do estado escondido e terminam no estado final).
        "c-sobe": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        "c-pop": {
          from: { opacity: "0", transform: "scale(0.6)" },
          to: { opacity: "1", transform: "none" },
        },
        "c-revela": {
          from: { clipPath: "inset(0 0 100% 0)" },
          to: { clipPath: "inset(0 0 0 0)" },
        },
        // A linha que acompanha a página se montando: "top" vai de ponta a ponta com a mesma curva do recorte.
        "c-varre": {
          "0%": { top: "0%", opacity: "0" },
          "5%, 94%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
        "c-digita": {
          from: { clipPath: "inset(0 100% 0 0)" },
          to: { clipPath: "inset(0 0 0 0)" },
        },
        "c-cresce": {
          from: { transform: "scaleY(0)" },
          to: { transform: "scaleY(1)" },
        },
        "c-some": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "c-risca": {
          from: { strokeDashoffset: "1" },
          to: { strokeDashoffset: "0" },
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
        rolar: "rolar 26s cubic-bezier(0.45, 0.05, 0.2, 1) infinite",
        flutua: "flutua 7s ease-in-out infinite",
        "c-sobe": "c-sobe 0.55s cubic-bezier(0.16, 1, 0.3, 1) both",
        "c-pop": "c-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "c-revela": "c-revela 1.5s cubic-bezier(0.65, 0, 0.35, 1) both",
        "c-varre": "c-varre 1.5s cubic-bezier(0.65, 0, 0.35, 1) both",
        "c-digita": "c-digita 1.1s steps(21, end) both",
        "c-cresce": "c-cresce 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
        "c-some": "c-some 0.6s ease-in-out both",
        "c-risca": "c-risca 0.7s ease-in-out both",
        troca: "troca 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};
