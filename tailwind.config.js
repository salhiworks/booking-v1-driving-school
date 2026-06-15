/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f6f7f9',
          100: '#eceef3',
          200: '#d5dae3',
          300: '#aebac9',
          400: '#7e8da4',
          500: '#5a6a83',
          600: '#465268',
          700: '#384354',
          800: '#222a37',
          900: '#0f1622',
          950: '#070b13',
        },
        navy: {
          50: '#eef4ff',
          100: '#d8e4ff',
          200: '#b9ceff',
          300: '#8badff',
          400: '#5582ff',
          500: '#3361f7',
          600: '#1f44e0',
          700: '#1934b3',
          800: '#152e8e',
          900: '#0c1e5e',
          950: '#08123a',
        },
        sun: {
          50: '#fffaeb',
          100: '#fef0c7',
          200: '#fde08a',
          300: '#fbcb4d',
          400: '#fab623',
          500: '#f3960d',
          600: '#d76e08',
          700: '#b24c0a',
          800: '#913c10',
          900: '#783211',
        },
        asphalt: {
          50: '#f5f6f7',
          100: '#e6e8eb',
          200: '#ced2d8',
          300: '#a7afba',
          400: '#7a8593',
          500: '#5d6877',
          600: '#4b5563',
          700: '#3e4651',
          800: '#363c45',
          900: '#23272d',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 22, 34, 0.04), 0 4px 12px rgba(15, 22, 34, 0.04)',
        card: '0 1px 2px rgba(15, 22, 34, 0.04), 0 12px 32px -10px rgba(15, 22, 34, 0.12)',
        elevated: '0 2px 6px rgba(15, 22, 34, 0.06), 0 24px 48px -16px rgba(15, 22, 34, 0.18)',
        ring: '0 0 0 1px rgba(15, 22, 34, 0.06), 0 8px 24px -8px rgba(15, 22, 34, 0.16)',
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(at 12% 14%, rgba(85, 130, 255, 0.18) 0px, transparent 50%), radial-gradient(at 88% 8%, rgba(250, 182, 35, 0.16) 0px, transparent 45%), radial-gradient(at 60% 100%, rgba(15, 30, 94, 0.10) 0px, transparent 50%)',
        'mesh-dark':
          'radial-gradient(at 12% 14%, rgba(85, 130, 255, 0.40) 0px, transparent 50%), radial-gradient(at 88% 8%, rgba(250, 182, 35, 0.28) 0px, transparent 45%), radial-gradient(at 60% 100%, rgba(0, 0, 0, 0.55) 0px, transparent 50%)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
