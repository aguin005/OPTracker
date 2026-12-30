import { useEffect, useRef, useState } from "react";

// Only browsers built on Chromium can bend what's behind an element. The rest
// get the same glass with a frosted back and a bright rim.
const CAN_BEND = "userAgentData" in navigator;
const RIM = 16; // how far in from the edge the glass curves, in pixels
const STRENGTH = 44; // how far the very edge bends the picture, in pixels

let panes = 0;

// A picture that says which way to bend each pixel: red for sideways, green for
// up and down, and mid-grey for flat glass. The rim curves like a drop's, so it
// shows what's further in, and the middle stays clear to look through.
function bendMap(width, height, radius) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const brush = canvas.getContext("2d");
  const picture = brush.createImageData(width, height);
  for (let y = 0, i = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1, i += 4) {
      const fromX = x + 0.5 - width / 2;
      const fromY = y + 0.5 - height / 2;
      const cornerX = Math.abs(fromX) - width / 2 + radius;
      const cornerY = Math.abs(fromY) - height / 2 + radius;
      const inCorner = cornerX > 0 && cornerY > 0;
      const depth = radius - (inCorner ? Math.hypot(cornerX, cornerY) : Math.max(cornerX, cornerY));
      const bend = Math.min(1, Math.max(0, 1 - depth / RIM)) ** 2;
      const outX = inCorner ? cornerX / Math.hypot(cornerX, cornerY) : Number(cornerX > cornerY);
      const outY = inCorner ? cornerY / Math.hypot(cornerX, cornerY) : Number(cornerX <= cornerY);
      picture.data[i] = 128 - 127 * bend * outX * Math.sign(fromX);
      picture.data[i + 1] = 128 - 127 * bend * outY * Math.sign(fromY);
      picture.data[i + 2] = 128;
      picture.data[i + 3] = 255;
    }
  }
  brush.putImageData(picture, 0, 0);
  return canvas.toDataURL();
}

// The pane of liquid glass behind something that floats over the page. Put it
// first inside an element that has a position and a border radius.
export default function Glass() {
  const ref = useRef(null);
  const [id] = useState(() => `bend-${(panes += 1)}`);
  const [bend, setBend] = useState(null);

  useEffect(() => {
    if (!CAN_BEND) return undefined;
    const pane = ref.current;
    const watcher = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = pane;
      if (!width || !height) return;
      const radius = Math.min(parseFloat(getComputedStyle(pane).borderTopLeftRadius), width / 2, height / 2);
      setBend((old) => (old?.width === width && old.height === height ? old : { width, height, map: bendMap(width, height, radius) }));
    });
    watcher.observe(pane);
    return () => watcher.disconnect();
  }, []);

  return (
    <>
      <span ref={ref} className={`glass ${bend ? "glass-bends" : ""}`} style={bend ? { "--bend": `url("#${id}")` } : undefined} aria-hidden="true" />
      {bend && (
        <svg className="glass-filter" aria-hidden="true">
          <filter id={id} x="0" y="0" width={bend.width} height={bend.height} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={bend.map} x="0" y="0" width={bend.width} height={bend.height} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={STRENGTH} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </>
  );
}
