/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hub: {
          green: '#16A34A',
          'green-light': '#22C55E',
          'green-dark': '#15803D',
          teal: '#0D9488',
          amber: '#D97706',
          danger: '#DC2626',
          navy: '#0F172A',
          slate: '#1E293B',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
