/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          dark: "#0a0a0b",
          accent: "#38bdf8",
          secondary: "#818cf8",
          card: "rgba(17, 17, 18, 0.7)",
        }
      },
      backgroundImage: {
        'premium-gradient': 'radial-gradient(circle at top right, #1e293b, #0f172a, #000000)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}

