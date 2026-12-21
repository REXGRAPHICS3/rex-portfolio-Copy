/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rex: { DEFAULT: '#FFD60A', soft: '#FFE55C', deep: '#E6BE00' },
        ink: {
          950: '#070707',
          900: '#0d0d0d',
          800: '#141414',
          700: '#1c1c1c',
          600: '#272727',
          500: '#3a3a3a',
          400: '#6b6b6b',
          300: '#9a9a9a',
          200: '#c9c9c9',
        },
      },
      fontFamily: {
        display: ['Syne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        wordIn: { '0%': { opacity: 0, transform: 'translateY(60%)' }, '100%': { opacity: 1, transform: 'none' } },
        sweep: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
        pulseDot: { '0%': { boxShadow: '0 0 0 0 rgba(255,214,10,.6)' }, '100%': { boxShadow: '0 0 0 10px rgba(255,214,10,0)' } },
        toastIn: { '0%': { opacity: 0, transform: 'translateY(12px) scale(.98)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'marquee-fast': 'marquee 24s linear infinite',
        'spin-slow': 'spinSlow 22s linear infinite',
        floaty: 'floaty 6s ease-in-out infinite',
        'fade-up': 'fadeUp .8s cubic-bezier(.2,.7,.2,1) both',
        'word-in': 'wordIn .55s cubic-bezier(.2,.7,.2,1) both',
        sweep: 'sweep 1s .6s cubic-bezier(.2,.7,.2,1) both',
        'pulse-dot': 'pulseDot 1.8s ease-out infinite',
        'toast-in': 'toastIn .3s ease-out both',
      },
    },
  },
  plugins: [],
}
