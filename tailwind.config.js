/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#071326',
          900: '#0D2240',
          800: '#153462',
        },
        gold: {
          700: '#9C7216',
          600: '#C99A2E',
          500: '#D4AF37',
          100: '#FEF3C7',
        },
        surface: {
          bg: '#F6F8FC',
          card: '#FFFFFF',
          text: '#0B1B33',
          muted: '#4B5C78',
        },
      },
      fontFamily: {
        heading: ['Cairo', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
        body: ['Tajawal', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
