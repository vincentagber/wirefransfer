import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        foreground: '#ffffff',
        accent: {
          DEFAULT: '#c8fa37',
          hover: '#d7ff4f',
          dark: '#a8d925',
          glow: 'rgba(200, 250, 55, 0.35)',
        },
        card: {
          bg: '#14151a',
          surface: '#1b1c22',
          surfaceHover: '#23242b',
          border: '#272930',
          borderLight: '#353742',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card-glow': '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 40px rgba(200, 250, 55, 0.05)',
        'btn-glow': '0 0 25px rgba(200, 250, 55, 0.45)',
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '28px',
      },
    },
  },
  plugins: [],
};

export default config;

