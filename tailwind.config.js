/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        aqi: {
          good: '#10b981',
          moderate: '#f59e0b',
          unhealthySensitive: '#f97316',
          unhealthy: '#ef4444',
          veryUnhealthy: '#8b5cf6',
          hazardous: '#7f1d1d',
        }
      },
    },
  },
  plugins: [],
}
