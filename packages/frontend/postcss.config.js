// postcss.config.js
export default {
  plugins: {
    // 這一行非常重要，告訴編譯器運行 Tailwind
    tailwindcss: {}, 
    autoprefixer: {},
  },
}