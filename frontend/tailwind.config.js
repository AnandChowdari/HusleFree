/** @type {import('tailwindcss').Config} */
import { tailwindExtend } from './src/design/tokens.js';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: tailwindExtend,
  },
  plugins: [],
};
