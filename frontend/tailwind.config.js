/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:   '#c0392b',
        secondary: '#27ae60',
        accent:    '#f39c12',
        background:'#1a0a0a',
        card:      '#2d1b1b',
        foreground:'#fff5f5',
      },
      fontFamily: {
        heading: ['"Mountains of Christmas"', 'cursive'],
        body:    ['Nunito', 'sans-serif'],
      },
      keyframes: {
        snowfall: {
          '0%':   { transform: 'translateY(-10vh) translateX(0)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) translateX(30px)', opacity: '0.3' },
        },
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        giftOpen: {
          '0%':   { transform: 'rotateX(0deg)' },
          '100%': { transform: 'rotateX(-120deg)' },
        },
        bounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
      animation: {
        snowfall:  'snowfall linear infinite',
        fadeIn:    'fadeIn 0.6s ease forwards',
        giftOpen:  'giftOpen 0.8s ease forwards',
        bounce:    'bounce 1.5s ease-in-out infinite',
        shimmer:   'shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
}
