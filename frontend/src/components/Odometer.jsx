import { useImperativeHandle, useLayoutEffect, useRef } from "react";

const TURN = 1.2; // from one digit to the next on its wheel, in ems
let widths = null;

function digitWidths() {
  if (widths) return widths;
  const brush = document.createElement("canvas").getContext("2d");
  brush.font = "900 200px Sansita";
  const found = Array.from({ length: 10 }, (_, digit) => brush.measureText(digit).width / 200);
  if (document.fonts.check("900 20px Sansita")) widths = found;
  return found;
}

// The digits of any number at all, whole or not, as [digit, x, y] in ems. Each
// wheel turns while the ones to its right go from 9 to 0.
function wheelsAt(number) {
  const wide = digitWidths();
  const places = String(Math.floor(number + 1e-6)).length;
  const glyphs = [];
  let x = 0;
  for (let k = places; k >= 0; k -= 1) {
    const unit = 10 ** k;
    const whole = Math.floor(number / unit + 1e-9);
    const turn = Math.min(1, Math.max(0, number - whole * unit - (unit - 1)));
    const blank = whole === 0 && k > 0;
    if (blank && turn === 0) continue;
    const [now, next] = [whole % 10, (whole + 1) % 10];
    const width = (blank ? 0 : wide[now]) * (1 - turn) + wide[next] * turn;
    if (!blank) glyphs.push([now, x + (width - wide[now]) / 2, turn * TURN]);
    if (turn > 0) glyphs.push([next, x + (width - wide[next]) / 2, (turn - 1) * TURN]);
    x += width;
  }
  return glyphs;
}

// The number on the water as the wheels of a counter, for while it's following
// a finger: `ref.current.set(806.4)`. The outlines are one layer and the white
// is another, so that no digit's outline covers the digit beside it.
export default function Odometer({ ref, value }) {
  const box = useRef(null);

  function set(number) {
    const glyphs = wheelsAt(number);
    for (const layer of box.current.children) {
      while (layer.children.length < glyphs.length) layer.append(document.createElement("i"));
      [...layer.children].forEach((glyph, i) => {
        const [digit, x, y] = glyphs[i] ?? ["", 0, 0];
        // Drawn by the stylesheet, so that it's no text on the page.
        if (glyph.dataset.digit !== String(digit)) glyph.dataset.digit = digit;
        glyph.style.transform = `translate(${x.toFixed(4)}em, ${y.toFixed(4)}em)`;
      });
    }
    // The size goes by how many digits there are, and a fourth one comes in gradually.
    const whole = Math.floor(number + 1e-6);
    const places = String(whole).length;
    const digits = places + (whole + 1 === 10 ** places ? number - whole : 0);
    box.current.closest(".up-next").style.setProperty("--digits", Math.max(3, digits));
  }

  useImperativeHandle(ref, () => ({ set }), []);
  useLayoutEffect(() => set(value), [value]);

  return (
    <span ref={box} className="odometer" aria-hidden="true">
      <span className="odometer-ink" />
      <span className="odometer-face" />
    </span>
  );
}
