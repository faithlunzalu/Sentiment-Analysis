
/** @type {import('tailwindcss').Config} */
export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        // Custom sentiment colors
        sentiment: {
          positive: '#22c55e', // green-500
          neutral: '#eab308',  // yellow-500
          negative: '#ef4444', // red-500
        }
      }
    },
  },
  plugins: [],
}
