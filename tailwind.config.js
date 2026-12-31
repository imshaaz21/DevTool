/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        main: 'var(--main)',
        mainHover: 'var(--main-hover)',
        mainAccent: 'var(--main-accent)',
        bg: 'var(--bg)',
        bw: 'var(--bw)',
        blank: 'var(--blank)',
        text: 'var(--text)',
        mtext: 'var(--mtext)',
        border: 'var(--border)',
        surfaceMuted: 'var(--surface-muted)',
        brand: {
          50: '#f1f4ff',
          100: '#e4eafb',
          200: '#c7d5f7',
          300: '#a3bcf3',
          400: '#88aaee',
          500: '#6f96e8',
          600: '#4f78d6',
          700: '#3c5fb3',
          800: '#273a6e',
          900: '#1d2232',
          950: '#131620',
        },
      },
      borderRadius: {
        base: '5px',
      },
      boxShadow: {
        shadow: 'var(--shadow)',
        'shadow-sm': 'var(--shadow-sm)',
        'shadow-lg': 'var(--shadow-lg)',
      },
      translate: {
        boxShadowX: '4px',
        boxShadowY: '4px',
        reverseBoxShadowX: '-4px',
        reverseBoxShadowY: '-4px',
      },
      fontWeight: {
        base: '500',
        heading: '700',
      },
    },
  },
  plugins: [],
}
