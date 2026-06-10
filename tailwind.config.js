/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'journey-bg': '#f8fafc',
        'journey-primary': '#6366f1',
        'journey-secondary': '#8b5cf6',
        'emotion-high': '#22c55e',
        'emotion-low': '#ef4444',
        'emotion-mid': '#f59e0b',
      },
    },
  },
  plugins: [],
}
