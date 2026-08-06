/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Azul institucional SERVISUCA, tomado directamente del logo (#003176)
        brand: {
          50: '#eff5fe',
          100: '#d8e7fd',
          200: '#aecffb',
          300: '#74aff7',
          400: '#3d8df0',
          500: '#0f6be0',
          600: '#0052c2',
          700: '#003f97',
          800: '#003176', // ← color exacto del logo
          900: '#002557',
          950: '#001e47',
        },
        // Grises con matiz azulado para el fondo oscuro (armonizan con el azul)
        ink: {
          100: '#eaeff7',
          200: '#d7dfec',
          300: '#b6c3d8',
          400: '#8697b4',
          500: '#5b7093',
          600: '#2c4166',
          700: '#1e3050',
          800: '#142136',
          900: '#0b1526',
          950: '#060d1a',
        },
      },
    },
  },
  plugins: [],
};
