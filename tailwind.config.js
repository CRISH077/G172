/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Exact palette from the approved KISU mockup — do not add other colors
        primary: '#FFFFFF',
        surface: '#111111',
        card: '#1A1A1A',
        border: '#2A2A2A',
        muted: '#888888',
        black: '#000000',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
