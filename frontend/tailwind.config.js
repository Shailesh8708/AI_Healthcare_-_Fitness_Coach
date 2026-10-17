/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#fdfdfb',
          100: '#faf8f5',
          200: '#f5f0e8',
        },
        slate: {
          850: '#151e2e',
        },
        brand: {
          orange: '#f97316',
          'orange-dark': '#ea580c',
          'orange-light': '#ffedd5',
          coral: '#f43f5e',
          'coral-light': '#ffe4e6',
          amber: '#f59e0b',
          'amber-light': '#fef3c7',
          mint: '#10b981',
          'mint-light': '#d1fae5',
          purple: '#8b5cf6',
          'purple-light': '#ede9fe',
          teal: '#06b6d4',
          'teal-light': '#cffafe',
          blue: '#3b82f6',
          'blue-light': '#dbeafe',
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-hover': '0 14px 40px 0 rgba(249, 115, 22, 0.12)',
        'glass-elevated': '0 20px 50px -10px rgba(15, 23, 42, 0.08), 0 0 25px rgba(249, 115, 22, 0.06)',
        'glow-orange': '0 0 25px rgba(249, 115, 22, 0.35)',
        'glow-mint': '0 0 25px rgba(16, 185, 129, 0.35)',
        'glow-purple': '0 0 25px rgba(139, 92, 246, 0.35)',
        'glow-coral': '0 0 25px rgba(244, 63, 94, 0.35)',
        '3d': '0 10px 25px -5px rgba(0, 0, 0, 0.06), 0 8px 10px -6px rgba(0, 0, 0, 0.04), 0 -2px 6px rgba(255, 255, 255, 0.8) inset',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-medium': 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
        'spin-slow': 'spin 18s linear infinite',
        'shimmer': 'shimmer 2.2s infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.03)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
