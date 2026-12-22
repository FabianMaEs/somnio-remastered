/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#0a0c10',
        surface: '#12151c',
        elevated: '#1a1e28',
        line: '#232836',
        'line-strong': '#343c50',
        ink: '#f1f3f7',
        'ink-muted': '#97a0b3',
        'ink-subtle': '#667085',
        accent: '#4e7bf2',
        'accent-hover': '#3d6be6',
        'accent-soft': '#182442',
        'lucid-bg': '#112a2b',
        'lucid-ink': '#38d3c0',
        'lucid-line': '#1d4c4e',
        'danger-bg': '#2c161b',
        'danger-ink': '#f26d7d',
        'danger-line': '#52252e',
        'warn-bg': '#292114',
        'warn-ink': '#eab348',
        'warn-line': '#4d3d1f',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        meta: ['13px', { lineHeight: '1.35' }],
        body: ['16px', { lineHeight: '1.5' }],
        title: ['20px', { lineHeight: '1.25' }],
      },
    },
  },
  plugins: [],
};
