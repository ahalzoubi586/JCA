import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        // Only the Inertia entry HTML + React pages (no Blade templates anymore)
        './resources/views/app.blade.php',
        './resources/js/**/*.{jsx,js}',
    ],

    theme: {
        extend: {
            fontFamily: {
                // IBM Plex Sans Arabic — perfect for RTL Arabic/English mixed UI
                sans: ['IBM Plex Sans Arabic', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    50:  '#f5f3ff',
                    100: '#ede9fe',
                    200: '#ddd6fe',
                    300: '#c4b5fd',
                    400: '#a78bfa',
                    500: '#8b5cf6',
                    600: '#7c3aed',
                    700: '#6d28d9',
                    800: '#5b21b6',
                    900: '#4c1d95',
                },
            },
            animation: {
                'slide-in': 'slideIn 0.3s ease-out',
                'fade-in':  'fadeIn 0.2s ease-out',
                'bounce-in': 'bounceIn 0.4s cubic-bezier(0.68,-0.55,0.27,1.55)',
            },
            keyframes: {
                slideIn: {
                    '0%':   { transform: 'translateX(100%)', opacity: 0 },
                    '100%': { transform: 'translateX(0)',    opacity: 1 },
                },
                fadeIn: {
                    '0%':   { opacity: 0 },
                    '100%': { opacity: 1 },
                },
                bounceIn: {
                    '0%':   { transform: 'scale(0.5)', opacity: 0 },
                    '80%':  { transform: 'scale(1.05)' },
                    '100%': { transform: 'scale(1)',   opacity: 1 },
                },
            },
        },
    },

    plugins: [forms],
};
