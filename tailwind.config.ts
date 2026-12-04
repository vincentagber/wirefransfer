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
        background: '#ffffff',
        foreground: '#161820',
        gray: '#d4d4d8',
        accent: {
          DEFAULT: '#059669',
          hover: '#047857',
          dark: '#065f46',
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
        cta: '0 1px 2px rgba(6, 95, 70, 0.25), 0 4px 12px -2px rgba(5, 150, 105, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
      },
      borderRadius: {
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};

export default config;

