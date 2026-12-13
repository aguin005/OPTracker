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
        // A plain, readable humanist sans for everyday text.
        sans: ['"Alegreya Sans"', "system-ui", "sans-serif"],
        // Rough pirate lettering for the big headings.
        display: ['"Pirata One"', "Georgia", "serif"],
        // Western slab, like the type on a bounty poster.
        poster: ['"Rye"', "Georgia", "serif"],
        // Marker handwriting for notes scribbled in the logbook.
        hand: ['"Permanent Marker"', '"Alegreya Sans"', "cursive"],
      },
      colors: {
        ink: "#1D1611",
        parchment: { DEFAULT: "#EADBB8", light: "#F6ECD2", dark: "#D7BF8F" },
        sepia: { DEFAULT: "#8A5A2B", dark: "#5B3A1C" },
        sea: { DEFAULT: "#1F7A99", deep: "#0F405A", light: "#63BFD0" },
        sky: "#BFE6EE",
        straw: "#F3C534",
        ribbon: "#D42A2A",
        wood: { DEFAULT: "#8A5530", dark: "#5A341B", light: "#B07A4A" },
      },
    },
  },
  plugins: [],
};
