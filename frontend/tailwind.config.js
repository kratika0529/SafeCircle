/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#161314',
        dusk: '#372743',
        signal: '#E6432E',
        bloom: '#F2545B',
        moss: '#3E6259',
        sand: '#F5EFE6',
        paper: '#FBF8F3',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 12px 40px -20px rgba(22, 19, 20, 0.35)',
      },
    },
  },
  plugins: [],
};
