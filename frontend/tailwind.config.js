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
        sans: ['"Kalam"', '"Marker Felt"', '"Comic Sans MS"', "cursive"],
        // Rough brush capitals for titles and numbers.
        title: ['"Caveat Brush"', '"Marker Felt"', '"Comic Sans MS"', "cursive"],
        // Marker-drawn Japanese lettering for kanji and sound effects.
        kanji: ['"Yusei Magic"', '"Hiragino Maru Gothic ProN"', '"Yu Gothic"', '"Noto Sans JP"', "sans-serif"],
      },
      colors: {
        ink: "#111111",
        paper: "#FAFAF7",
      },
    },
  },
  plugins: [],
};
