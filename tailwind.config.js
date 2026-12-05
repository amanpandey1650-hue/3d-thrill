/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        alabaster: '#F8FAFC',
        ink: '#0F172A',
        sunset: {
          DEFAULT: '#EA580C',
          hover: '#C2410C',
          soft: '#FFF7ED',
        },
        himalayan: {
          DEFAULT: '#0D9488',
          deep: '#0F766E',
          soft: '#F0FDFA',
        },
      },
      boxShadow: {
        ambient: '0 8px 30px rgb(15 23 42 / 0.06)',
        sunset: '0 10px 26px -6px rgba(234, 88, 12, 0.35)',
      },
    },
  },
  plugins: [],
};
