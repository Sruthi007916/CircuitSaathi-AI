/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#04070f',
          900: '#060b18',
          800: '#0a1224',
          700: '#101a30',
          600: '#182540',
          500: '#22314f',
        },
        cyan: {
          DEFAULT: '#22d3ee',
          glow: '#67e8f9',
        },
        neon: {
          cyan: '#22d3ee',
          blue: '#3b82f6',
          violet: '#8b5cf6',
          orange: '#fb923c',
          green: '#34d399',
          red: '#f87171',
          amber: '#fbbf24',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'neon-cyan': '0 0 24px rgba(34,211,238,0.25), 0 0 60px rgba(34,211,238,0.08)',
        'neon-violet': '0 0 24px rgba(139,92,246,0.25), 0 0 60px rgba(139,92,246,0.08)',
        'neon-orange': '0 0 24px rgba(251,146,60,0.25), 0 0 60px rgba(251,146,60,0.08)',
      },
      animation: {
        'led-blink': 'ledBlink 2.4s ease-in-out infinite',
        'spark': 'spark 3.2s ease-in-out infinite',
        'drift': 'drift 12s ease-in-out infinite',
        'trace-flow': 'traceFlow 3s linear infinite',
        'sweep': 'sweep 6s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        ledBlink: {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 4px currentColor)' },
          '50%': { opacity: '0.35', filter: 'drop-shadow(0 0 1px currentColor)' },
        },
        spark: {
          '0%, 100%': { opacity: '0', transform: 'scale(0.6)' },
          '50%': { opacity: '1', transform: 'scale(1)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        traceFlow: {
          'to': { strokeDashoffset: '-40' },
        },
        sweep: {
          'from': { transform: 'translateX(-30%)' },
          'to': { transform: 'translateX(130%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
