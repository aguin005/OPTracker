export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  // hover: styles only apply where a real mouse can hover, so on phones they
  // don't stay stuck on after a tap.
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      fontFamily: {
        // Hand-lettered captions, buttons and everyday text.
        sans: ['"Comic Neue"', '"Comic Sans MS"', '"Chalkboard SE"', "sans-serif"],
        // Tall condensed capitals for titles and numbers.
        title: ['"Anton"', "Impact", '"Arial Narrow"', "sans-serif"],
        // Heavy Japanese lettering for kanji and sound effects.
        kanji: ['"Dela Gothic One"', '"Hiragino Sans"', '"Yu Gothic"', '"Noto Sans JP"', "sans-serif"],
      },
      colors: {
        ink: "#111111",
        paper: "#FAFAF7",
      },
    },
  },
  plugins: [],
};
