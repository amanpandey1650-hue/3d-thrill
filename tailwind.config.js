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
        alabaster: '#0F181E',
        ink: '#F8FAFC',
        sunset: {
          DEFAULT: '#3572EF',
          hover: '#2563EB',
          soft: '#18242C',
        },
        himalayan: {
          DEFAULT: '#2DD4BF',
          deep: '#0F766E',
          soft: '#131E26',
        },
      },
      boxShadow: {
        ambient: '0 16px 40px rgba(0, 0, 0, 0.35)',
        sunset: '0 10px 26px -6px rgba(53, 114, 239, 0.35)',
      },
    },
  },
  plugins: [],
};
