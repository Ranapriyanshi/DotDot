/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        rose: {
          DEFAULT: '#E8445A',
          50: '#FEF2F3',
          100: '#FDE8EA',
          500: '#E8445A',
          600: '#D03350',
        },
        indigo: {
          DEFAULT: '#5B6EF5',
          50: '#EEF0FE',
          500: '#5B6EF5',
          600: '#4A5DE0',
        },
        ground: '#F4F5F8',
        ink: '#16172A',
      },
    },
  },
};
