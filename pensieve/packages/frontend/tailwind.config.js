/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#B7947F',
          hover: '#C8A995',
          active: '#A3806B',
          light: '#E8D8CD',
        },
        accent: {
          orange: '#E9B88F',
          green: '#A9B79F',
          red: '#C98A8A',
        },
        surface: {
          page: '#FFFBF7',
          card: '#FFFFFF',
          'page-dark': '#1A1614',
          'card-dark': '#242019',
        },
        text: {
          primary: '#3D3630',
          secondary: '#6B635C',
          tertiary: '#9A928A',
          'primary-dark': '#F5EDE6',
          'secondary-dark': '#A89E94',
          'tertiary-dark': '#6B635C',
        },
        border: {
          DEFAULT: '#F0EBE6',
          dark: '#332E28',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['Inter', 'Source Han Sans CN', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(90deg, #B7947F 0%, #E9B88F 100%)',
        'page-gradient': 'linear-gradient(180deg, #FFFBF7 0%, #F8F2ED 100%)',
        'brand-gradient-dark': 'linear-gradient(90deg, #C8A995 0%, #E9B88F 100%)',
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
