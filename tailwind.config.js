/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        saturn: {
          primary: '#6F52E6',
          light: '#F3EFFF',
          hover: '#5D3FE0',
          dark: '#35227A',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        editorial: ['"Playfair Display"', '"Cormorant Garamond"', '"Cinzel"', 'Didot', 'serif'],
        display: ['"Cormorant Garamond"', '"Cinzel"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      }
    }
  },
  plugins: [],
};
