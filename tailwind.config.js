/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#005626',
          dark: '#003e1a',
          light: '#007f38'
        },
        accent: {
          DEFAULT: '#F5B041',
          dark: '#e09a32',
          light: '#f7c469'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
