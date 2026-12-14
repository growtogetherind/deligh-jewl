/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FDFBF7',
          100: '#F8F3EA',
          200: '#EFE4D0',
          300: '#E2CFAe',
          400: '#D4B883',
          500: '#C2A370', // Primary Champagne Gold
          600: '#AA8852',
          700: '#8B6B3A',
          800: '#694E27',
          900: '#483418',
          950: '#261A0B',
        },
        brand: {
          gold: '#C2A370',
          goldLight: '#E8D9BF',
          goldDark: '#9F7F4B',
          charcoal: '#1A1A1A',
          graphite: '#262626',
          sand: '#F9F6F0',
          cream: '#FAF7F2',
          border: '#E8E4DC',
          muted: '#71717A',
        },
        primary: {
          DEFAULT: '#C2A370',
          dark: '#1F1F1F',
          light: '#E8D9BF',
          50: '#FDFBF7',
          500: '#C2A370',
          600: '#AA8852',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          container: '#F9F6F0',
          'container-low': '#FAF7F2',
          'container-lowest': '#FFFFFF',
          'container-high': '#E8E4DC',
        },
        'on-surface': '#1F1F1F',
        'on-surface-variant': '#71717A',
        outline: '#E8E4DC',
        'outline-variant': '#D4CEBF',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', '"Noto Sans Devanagari"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      fontSize: {
        'title-22': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em' }],
      },
      boxShadow: {
        'luxury-sm': '0 2px 10px rgba(0, 0, 0, 0.03), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'luxury': '0 10px 30px -5px rgba(0, 0, 0, 0.04), 0 4px 12px -2px rgba(0, 0, 0, 0.02)',
        'luxury-hover': '0 20px 35px -10px rgba(0, 0, 0, 0.08), 0 10px 15px -5px rgba(0, 0, 0, 0.04)',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
          xl: '2.5rem',
        },
      },
    },
  },
  plugins: [],
}
