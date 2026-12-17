import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0D2117',
          900: '#122E20',
          800: '#1B402E',
          700: '#24523B',
          600: '#2F684B',
          100: '#E9F4ED',
          50: '#F3F9F5',
        },
        harvest: '#F5D25D',
        ivory: '#F9F9F5',
        ink: '#19221D',
        charcoal: '#19221D',
        muted: '#606E66',
        line: '#DAE2DD',
        success: '#1B402E',
        warning: '#7A5D00',
        danger: '#C62828',
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(18, 46, 32, 0.07)',
        card: '0 2px 12px rgba(18, 46, 32, 0.05)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
