/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './App.tsx',
    './index.tsx',
    './components/**/*.{ts,tsx}',
    './services/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#1F6F4A',
          greenHover: '#185A3B',
          greenSoft: '#EAF4EE',
          gold: '#A67C2E',
          goldSoft: '#FBF6EB',
        },
        apple: {
          canvas: '#F5F5F7',
          surface: '#FFFFFF',
          ink: '#1D1D1F',
          secondary: '#6E6E73',
          tertiary: '#86868B',
          hairline: 'rgba(0,0,0,0.08)',
        },
        smoke: {
          white: '#F5F5F7',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
        brand: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
        botanical: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        brand: '-0.02em',
      },
    },
  },
  plugins: [],
};
