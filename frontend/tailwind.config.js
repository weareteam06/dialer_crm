/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',
          secondary: '#0EA5E9',
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          ink: '#0F172A',
          muted: '#64748B',
          line: '#E2E8F0',
          canvas: '#F8FAFC'
        }
      },
      borderRadius: {
        xl: '12px'
      },
      boxShadow: {
        premium: '0 18px 45px rgba(15, 23, 42, 0.08)'
      }
    }
  },
  plugins: []
};
