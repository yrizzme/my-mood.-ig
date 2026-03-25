import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lavender: {
          DEFAULT: '#c1baff',
          50: '#f5f5ff',
          100: '#eeeeff',
          200: '#e0e0ff',
          300: '#c8c8ff',
          400: '#c1baff',
          500: '#a899ff',
          600: '#8f77ff',
          700: '#7655ff',
          800: '#5d33ff',
          900: '#4411ff',
        },
        cream: {
          DEFAULT: '#fdf6f8',
          50: '#ffffff',
          100: '#fdf6f8',
          200: '#faeef2',
          300: '#f5dce5',
          400: '#e8b7c5',
          500: '#d492a5',
        },
        dark: {
          DEFAULT: '#1c1c1c',
          50: '#fdf6f8',
          100: '#2a2a2a',
          200: '#242424',
          300: '#1c1c1c',
          400: '#151515',
          500: '#0f0f0f',
          600: '#000000',
        },
        oled: {
          DEFAULT: '#000000',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        'none': '0',
        'sm': '0.25rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
        'full': '9999px',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'lift': '0 8px 24px rgba(0, 0, 0, 0.12)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 4px 16px rgba(193, 186, 255, 0.2)',
      },
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
