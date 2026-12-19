/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cinema: {
          dark: '#0f172a',
          card: '#1e293b',
          primary: '#3b82f6',
          secondary: '#64748b',
          accent: '#f59e0b',
          success: '#22c55e',
          warning: '#eab308',
          error: '#ef4444',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
}
