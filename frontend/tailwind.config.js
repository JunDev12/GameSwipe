/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#090B12',
        surface: '#111522',
        'surface-elevated': '#181E30',
        'surface-hover': '#1F2740',
        border: '#252E47',
        'accent-violet': '#8B5CF6',
        'accent-cyan': '#38BDF8',
        'accent-pink': '#EC4899',
        'swipe-like': '#22C55E',
        'swipe-skip': '#F59E0B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(139, 92, 246, 0.45)',
        'glow-cyan': '0 0 36px -10px rgba(56, 189, 248, 0.4)',
        'glow-like': '0 0 32px -6px rgba(34, 197, 94, 0.5)',
        card: '0 24px 60px -18px rgba(0, 0, 0, 0.75)',
      },
      backgroundImage: {
        'mesh-dark':
          'radial-gradient(at 15% 10%, rgba(139, 92, 246, 0.16) 0px, transparent 48%), radial-gradient(at 85% 20%, rgba(56, 189, 248, 0.12) 0px, transparent 46%), radial-gradient(at 50% 95%, rgba(236, 72, 153, 0.08) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
};
