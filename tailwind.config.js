/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      phone: { max: '809.98px' },
      tablet: { min: '810px', max: '1199.98px' },
      desktop: { min: '1200px' },
    },
    extend: {
      colors: {
        ink: 'var(--ink)',
        'ink-raised': 'var(--ink-raised)',
        paper: 'var(--paper)',
        surface: 'var(--surface)',
        line: 'var(--line)',
        'line-light': 'var(--line-light)',
        text: 'var(--text)',
        'text-soft': 'var(--text-soft)',
        'text-inverse': 'var(--text-inverse)',
        'text-inverse-soft': 'var(--text-inverse-soft)',
        accent: 'var(--accent)',
        'on-accent': 'var(--on-accent)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        display: ['var(--size-display)', { lineHeight: 'var(--leading-display)', letterSpacing: 'var(--tracking-display)' }],
        h2: ['var(--size-h2)', { lineHeight: 'var(--leading-h2)', letterSpacing: 'var(--tracking-h2)' }],
        h3: ['var(--size-h3)', { lineHeight: 'var(--leading-h3)', letterSpacing: 'var(--tracking-h3)' }],
        lede: ['var(--size-lede)', { lineHeight: 'var(--leading-lede)', letterSpacing: 'var(--tracking-lede)' }],
        body: ['var(--size-body)', { lineHeight: 'var(--leading-body)' }],
        small: ['var(--size-small)', { lineHeight: 'var(--leading-small)' }],
        label: ['var(--size-label)', { lineHeight: 'var(--leading-label)', letterSpacing: 'var(--tracking-label)' }],
        stat: ['var(--size-stat)', { lineHeight: 'var(--leading-stat)', letterSpacing: 'var(--tracking-stat)' }],
        button: ['var(--size-button)', { lineHeight: 'var(--leading-button)', letterSpacing: 'var(--tracking-button)' }],
        logo: ['var(--size-logo)', { lineHeight: 'var(--leading-logo)', letterSpacing: 'var(--tracking-logo)' }],
      },
      maxWidth: { content: '1360px' },
      borderRadius: { none: '0px', lg: '10px', xl: '14px' },
      boxShadow: { none: 'none' },
    },
  },
  plugins: [],
};
