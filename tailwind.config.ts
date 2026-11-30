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
        background: '#161820',
        foreground: '#ffffff',
        gray: '#d4d4d8',
        accent: {
          DEFAULT: '#c8fa37',
          hover: '#d4ff52',
          dark: '#a8d925',
        },
        surface: {
          card: '#121318',
          elevated: '#181a21',
          hover: '#1f222b',
          border: 'rgba(255, 255, 255, 0.08)',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 24px 64px -16px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        cta: '0 1px 2px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
      },
      borderRadius: {
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};

export default config;

