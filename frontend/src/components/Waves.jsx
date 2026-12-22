// The loose edge of a black flag. The wave is drawn a few lengths wider than
// it needs to be, so it can slide sideways and look like cloth in the wind.
export default function Waves() {
  const waves = Array.from({ length: 14 }, () => "q80 -34 160 0t160 0").join("");
  return (
    <svg className="waves" viewBox="0 0 640 60" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M-1600 34${waves}V-60H-1600Z`} />
    </svg>
  );
}
