/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wargame: {
          bg: '#171a1d',
          card: '#20252b',
          border: '#333b45',
          panel: '#1b1f24',
          accent: '#e69500',
          german: '#4c657a',
          american: '#717546',
          russian: '#945d3b',
          british: '#8f7b57',
          french: '#486882',
          markerRed: '#c53030',
          markerYellow: '#d69e2e',
          markerBlue: '#3182ce',
          hexGrass: '#8db277',
          hexBuildingWood: '#b48a60',
          hexBuildingStone: '#8f949c',
          hexRoad: '#b09e7c',
          hexWoods: '#4e7e43',
          hexGrain: '#e2ca69',
          hexBrush: '#779966',
          hexHill: '#a4986b'
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        military: ['"Oswald"', 'Impact', 'sans-serif']
      }
    },
  },
  plugins: [],
}
