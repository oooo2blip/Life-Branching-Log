/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'apple-gray': '#F5F5F7',
        'apple-dark': '#1D1D1F',
        'apple-medium': '#86868B',
        'apple-blue': '#007AFF',
        'apple-green': '#34C759',
        'apple-orange': '#FF9500',
        'apple-red': '#FF3B30',
      },
      borderRadius: {
        'apple': '12px',
        'apple-large': '16px',
      },
      boxShadow: {
        'apple': '0 2px 10px rgba(0, 0, 0, 0.08)',
        'apple-hover': '0 4px 20px rgba(0, 0, 0, 0.12)',
        'apple-active': '0 1px 5px rgba(0, 0, 0, 0.08)',
      },
      transitionTimingFunction: {
        'apple': 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      }
    },
  },
  plugins: [],
}
