/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Vault & Receipt — deep banking surfaces
        midnight: {
          DEFAULT: '#0f1623',
          100: '#1a2332',
          200: '#243042',
          300: '#2e3e54',
        },
        ivory: {
          DEFAULT: '#fafaf7',
          secondary: '#c8c5b8',
          muted: '#8b8679',
          faint: '#3d3c38',
        },
        vault: {
          green: '#16a34a',
          'green-dim': '#15803d',
          crimson: '#dc2626',
          'crimson-dim': '#b91c1c',
          gold: '#d97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        vault: '0 0 0 1px rgba(250,250,247,0.06)',
        'vault-md':
          '0 0 0 1px rgba(250,250,247,0.06), 0 8px 24px rgba(0,0,0,0.4)',
        'vault-lg':
          '0 0 0 1px rgba(250,250,247,0.08), 0 16px 48px rgba(0,0,0,0.5)',
        card: '0 0 0 1px rgba(250,250,247,0.10), 0 2px 8px rgba(0,0,0,0.3)',
      },
      borderColor: {
        vault: 'rgba(250,250,247,0.06)',
        'vault-strong': 'rgba(250,250,247,0.10)',
        'vault-stronger': 'rgba(250,250,247,0.18)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'flip-card': 'flipCard 0.4s ease-in-out',
        spin: 'spin 0.8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        flipCard: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
      },
    },
  },
  plugins: [],
};
