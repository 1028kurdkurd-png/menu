/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#231f20',
        accent: '#c68a53',
        light: '#f6f4f2',
        green: '#76a35a',
        muted: '#f6f4f2',
      },
      fontFamily: {
        sans: ['Inter', 'Vazirmatn', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial'],
        arabic: ['"Noto Sans Arabic"', 'Vazirmatn', 'system-ui']
      },
      borderRadius: {
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px'
      },
      boxShadow: {
        'card': '0 8px 20px rgba(35,31,32,0.12)',
        'elevated': '0 12px 40px rgba(35,31,32,0.12)'
      }
    },
  },
  plugins: [],
}