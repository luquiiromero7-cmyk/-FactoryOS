/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral, calm base palette (Linear / Stripe inspired)
        ink: {
          950: '#0a0a0c',
          900: '#0f0f12',
          850: '#141418',
          800: '#1a1a1f',
          750: '#212127',
          700: '#2a2a31',
          600: '#3a3a44',
          500: '#5a5a66',
          400: '#8a8a99',
          300: '#b4b4c0',
          200: '#d6d6de',
          100: '#eeeef2',
        },
        // Soft accent — never loud
        accent: {
          DEFAULT: '#7c8cf8',
          soft: '#9aa6fb',
          dim: '#5b6ad6',
        },
        positive: '#5ecb9e',
        caution: '#e8c26a',
        attention: '#e88f8f',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Inter',
          'Segoe UI',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.10)',
        soft: '0 1px 3px rgba(0,0,0,0.20)',
        glow: '0 0 0 1px rgba(124,140,248,0.14), 0 8px 32px rgba(124,140,248,0.10)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s cubic-bezier(0.16,1,0.3,1)',
      },
    },
  },
  plugins: [],
}
