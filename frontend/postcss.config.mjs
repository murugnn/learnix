/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
    // autoprefixer is often included by default in newer Next.js
    // but it's safe to be explicit.
    'autoprefixer': {},
  },
};

export default config;