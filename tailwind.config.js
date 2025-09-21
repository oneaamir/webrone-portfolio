/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'suisse': ['Suisse', 'sans-serif'],
        'suisseMono': ['SuisseMono', 'monospace'],
        'inter': ['Inter', 'sans-serif'],
        'caveat': ['Caveat', 'cursive'],
      },
      colors: {
        'dark-gray': '#272727',
        'dark-gray-50': '#27272780',
        'light-gray': '#EBEBEB',
        'stone-gray': '#9F9F9F',
        'dark-charcoal': '#3D3D3D',
      },
      animation: {
        'slideDown': 'slideDown 0.3s ease-in-out forwards',
        'slideUp': 'slideUp 0.3s ease-in-out forwards',
        'spinInfinity': 'spinInfinity 6s linear infinite',
        'fadeUp': 'fadeUp 1s forwards',
        'scroll': 'scroll var(--animation-duration,50s) var(--animation-direction,forwards) linear infinite',
        'scroll-left': 'scroll-left 250s linear infinite',
        'shine': 'shine 10s infinite',
        'bounce-down': 'bounce-down 1s ease-in-out infinite',
        'bounce-left': 'bounce-left 1s ease-in-out infinite',
      },
      keyframes: {
        slideDown: {
          '0%': { transform: 'translateY(-100%)' },
          'to': { transform: 'translateY(0)' }
        },
        slideUp: {
          '0%': { transform: 'translateY(0)' },
          'to': { transform: 'translateY(-100%)' }
        },
        spinInfinity: {
          '0%': { transform: 'rotate(1turn)' },
          'to': { transform: 'rotate(0deg)' }
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' }
        },
        scroll: {
          'to': { transform: 'translate(calc(-50% - 0.5rem))' }
        },
        'scroll-left': {
          '0%': { transform: 'translateX(0)' },
          'to': { transform: 'translateX(-50%)' }
        },
        shine: {
          '0%': { left: '-150%' },
          '30%': { left: '150%' },
          'to': { left: '150%' }
        },
        'bounce-down': {
          '0%': { transform: 'rotate(-4deg) translateY(-12px)' },
          '50%': { transform: 'rotate(-4deg) translateY(4px)' },
          'to': { transform: 'rotate(-4deg) translateY(0)' }
        },
        'bounce-left': {
          '0%': { transform: 'rotate(-4deg) translateY(-12px)' },
          '50%': { transform: 'rotate(-4deg) translateY(4px)' },
          'to': { transform: 'rotate(-4deg) translateY(0)' }
        }
      },
      backdropBlur: {
        '12px': '12px',
        '15px': '15px',
      },
      boxShadow: {
        'custom': '0 4px 8px 0 rgba(39,39,39,0.06), 0 2px 4px 0 rgba(39,39,39,0.04), 0 1px 2px 0 rgba(39,39,39,0.04), 0 0 0 2px rgba(39,39,39,0.08), inset 0 -0.5px 0.5px 0 rgba(41,41,41,0.08)',
        'button': 'inset 0 0 3px 2px rgba(255,255,255,0.2), inset 0 0 12px 4px rgba(255,255,255,0.13), 0 4px 3px -4px rgba(0,0,0,0.5)',
      }
    },
  },
  plugins: [],
}
