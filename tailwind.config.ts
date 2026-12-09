import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: {
      forest: { 900: '#173B2B', 800: '#214A35', 700: '#28563D', 600: '#376B4D' },
      harvest: '#EFCB39', ivory: '#F6F5EF', charcoal: '#202720', muted: '#6C756D', line: '#E3E6E0',
      success: '#214F37', warning: '#705D00', danger: '#BA1A1A'
    },
    fontFamily: { sans: ['Plus Jakarta Sans', 'Arial', 'sans-serif'] },
    boxShadow: { soft: '0 8px 30px rgba(23,59,43,.08)' },
    borderRadius: { xl2: '1.25rem' }
  }}, plugins: []
};
export default config;
