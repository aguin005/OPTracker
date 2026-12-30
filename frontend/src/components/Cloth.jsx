// What makes a black block a flag: folds of light passing over it, and a loose
// hem with a stitched seam that hangs over whatever comes below. The hem is
// drawn a few lengths wider than it needs to be, so it can slide sideways like
// cloth in the wind.
const WAVES = "q80 -34 160 0t160 0".repeat(14);

export default function Cloth() {
  return (
    <>
      <span className="folds" aria-hidden="true" />
      <svg className="hem" viewBox="0 0 640 60" preserveAspectRatio="none" aria-hidden="true">
        <path className="hem-back" d={`M-1500 41${WAVES}V-60H-1500Z`} />
        <path d={`M-1600 34${WAVES}V-60H-1600Z`} />
        <path className="hem-seam" d={`M-1600 21${WAVES}`} />
      </svg>
    </>
  );
}
