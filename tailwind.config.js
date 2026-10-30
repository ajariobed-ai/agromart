/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        editorial: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef4f1',
          100: '#dce9e4',
          200: '#bad2c9',
          500: '#398571',
          600: '#0f4f3e',
          700: '#0f4f3e',
          800: '#083b2e',
        },
        forest: '#0f4f3e',
        paleBlue: '#b8d2ec',
        lime: '#bde35b',
        canvas: '#f6f5ef',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(15, 79, 62, 0.05), 0 2px 6px -1px rgba(15, 79, 62, 0.03)',
        card: '0 10px 30px -4px rgba(15, 79, 62, 0.08), 0 4px 12px -2px rgba(15, 79, 62, 0.04)',
        elevated: '0 20px 40px -6px rgba(15, 79, 62, 0.12), 0 8px 16px -4px rgba(15, 79, 62, 0.06)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 160ms ease-out',
      },
    },
  },
  plugins: [],
}
