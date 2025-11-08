/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#222fb9",
      },
      screens: {
        xs: "475px",
      },
    },
  },
  safelist: [],
  plugins: [
    require('tailwind-scrollbar'),
  ],
  experimental: {
    optimizeUniversalDefaults: false, // optional tweak
  },
};
