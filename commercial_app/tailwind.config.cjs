/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#0a192f",
          800: "#112240",
        },
        ivory: {
          50: "#fdfbf7",
          100: "#f7f3e8",
        },
        gold: {
          100: "#fcf6ba",
          200: "#fbf5b7",
          300: "#ede574",
          400: "#d4af37",
          500: "#c5a028",
          600: "#a68216",
          700: "#8c6d12",
        },
      },
      fontFamily: {
        display: ['"Cinzel"', "serif"],
        serif: ['"Cormorant Garamond"', '"Playfair Display"', "serif"],
        sans: ['"Inter"', '"Lato"', "sans-serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
