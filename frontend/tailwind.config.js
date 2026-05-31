/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ipl: {
          blue: '#004B87',
          gold: '#D4AF37',
          darkBlue: '#050a18',
          navy: '#0a192f',
          cardNavy: '#0f2744',
          accentGold: '#ffd700',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
