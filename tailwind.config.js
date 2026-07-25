export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#141026',
          soft: '#2a2440',
          muted: '#6b6486',
        },
        grape: {
          50: '#f3effe',
          100: '#e6dcfd',
          200: '#cbb6fb',
          300: '#a983f6',
          400: '#8a54ef',
          500: '#6d2ee0',
          600: '#5a1fc4',
          700: '#4a199f',
        },
        reef: {
          50: '#e8fbf7',
          100: '#c6f4ea',
          200: '#9eecda',
          300: '#5fe0c6',
          400: '#22cba7',
          500: '#0fae8d',
        },
        coral: {
          50: '#fff0ec',
          100: '#ffd9cf',
          300: '#ff9d85',
          400: '#ff6f4d',
          500: '#f5502b',
        },
        sun: {
          300: '#ffd465',
          400: '#ffbe20',
          500: '#f5a300',
        },
        sky2: {
          300: '#66b8ff',
          400: '#2f97ff',
          500: '#0a78ee',
        },
      },
      fontFamily: {
        sans: ['Onest', 'system-ui', 'sans-serif'],
        display: ['"Clash Display"', 'Onest', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(80, 40, 160, 0.25)',
        pop: '0 18px 50px -14px rgba(80, 40, 160, 0.35)',
      },
      borderRadius: {
        '2.5xl': '1.35rem',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
}
