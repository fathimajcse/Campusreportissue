/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f6fb',
          100: '#e6ebf5',
          200: '#c8d4ec',
          300: '#9bb3dc',
          400: '#6c8fc9',
          500: '#4a6fb5',
          600: '#3a579a',
          700: '#2f467c',
          800: '#263761',
          900: '#1b2a47',
          950: '#101a2e',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
