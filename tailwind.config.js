/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eaf4ff',
          100: '#d5e9ff',
          200: '#aed3ff',
          500: '#1668c7',
          600: '#034ea2',
          700: '#023b7c',
        },
        crimson: {
          50: '#fff1f2',
          100: '#ffe1e3',
          500: '#ed1c24',
          600: '#d6151c',
          700: '#b31017',
        },
        gold: {
          100: '#fdf497',
          400: '#f6c95c',
          500: '#eab308',
        },
        navy: {
          50: '#f6f7f9',
          100: '#e5e9f0',
          500: '#64748b',
          700: '#334155',
          900: '#0f172a',
          950: '#081b33',
        },
      },
      boxShadow: {
        card: '0 8px 28px -8px rgba(3, 78, 162, 0.10)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-1.5deg)' },
          '50%': { transform: 'rotate(1.5deg)' },
        },
        wave: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(14deg)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(0.75)' },
          '50%': { transform: 'scale(1.12)' },
        },
        confetti: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(105vh) rotate(540deg)', opacity: '0' },
        },
        ring: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
      animation: {
        rise: 'rise 0.35s ease-out both',
        float: 'float 3.2s ease-in-out infinite',
        sway: 'sway 4s ease-in-out infinite',
        wave: 'wave 1.8s ease-in-out infinite',
        breathe: 'breathe 8s ease-in-out infinite',
        confetti: 'confetti 3s linear forwards',
        ring: 'ring 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
