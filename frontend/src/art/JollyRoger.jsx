import { HEADGEAR } from "./headgear";

const CRANIUM = "M200 64C262 64 304 106 304 160C304 214 264 256 200 256C136 256 96 214 96 160C96 106 138 64 200 64Z";
const JAW = "M200 200C240 200 262 238 262 270C262 304 236 330 200 330C164 330 138 304 138 270C138 238 160 200 200 200Z";
const BONES = [[58, 64, 342, 330], [342, 64, 58, 330]];

// One long bone with two knobs at each end. Every bone is drawn once in ink
// and again a little smaller in white, so they outline each other cleanly.
function Bones({ grow, colour }) {
  return (
    <g fill={colour} stroke={colour}>
      {BONES.map(([x1, y1, x2, y2]) => {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const [across, down] = [-Math.sin(angle) * 19, Math.cos(angle) * 19];
        return (
          <g key={x1}>
            <path strokeWidth={30 + 2 * grow} d={`M${x1} ${y1}L${x2} ${y2}`} />
            {[[x1, y1], [x2, y2]].map(([x, y]) => [1, -1].map((side) => (
              <circle key={`${x}${side}`} stroke="none" cx={x + across * side} cy={y + down * side} r={21 + grow} />
            )))}
          </g>
        );
      })}
    </g>
  );
}

// The skull and crossbones, built up in the nine steps of Eiichiro Oda's own
// guide: a circle, three circles inside it, a jaw, two lines across, three
// down, the bones, a false finish, filled eyes, and then a hat. `step` is how
// far along the drawing is, and `hat` names what goes on top (see
// headgear.jsx). `laugh` changes to make it laugh.
export function JollyShape({ step = 9, hat = "straw", ink = 11, bones = true, laugh = 0 }) {
  if (step === 7) return <TaDa />;
  const finished = step >= 8;
  return (
    <g stroke="#000" strokeWidth={ink} strokeLinecap="round" strokeLinejoin="round">
      {step >= 6 && bones && (
        <g className="part-bones" strokeLinecap="butt">
          <Bones grow={ink / 2} colour="#000" />
          <Bones grow={-ink / 2} colour="#fff" />
        </g>
      )}
      <g className="part-skull">
        {step >= 3 && (
          <g key={laugh} className={laugh ? "jaw-laughing" : undefined}>
            <path fill="#fff" stroke="none" d={JAW} />
            {finished && <path fill="#dcdce2" stroke="none" d="M214 330C246 324 262 302 262 270V236H238C243 278 238 308 214 330Z" />}
            <path fill="none" d={JAW} />
            {step >= 4 && <path fill="none" d="M140 262C172 280 228 280 260 262M141 288C172 306 228 306 259 288" />}
            {step >= 5 && <path fill="none" d="M169 240L171 299M200 240V302M231 240L229 299" />}
          </g>
        )}
        <path fill="#fff" stroke="none" d={CRANIUM} />
        {finished && <path fill="#dcdce2" stroke="none" d="M304 160C304 214 264 256 204 256C250 240 278 206 278 160C278 132 270 112 254 82C286 98 304 126 304 160Z" />}
        <path fill="none" d={CRANIUM} />
        {step >= 2 && (
          <g fill={finished ? "#000" : "none"}>
            <ellipse cx="154" cy="177" rx="29" ry="32" />
            <ellipse cx="246" cy="177" rx="29" ry="32" />
            <ellipse cx="200" cy="219" rx="8" ry="10" />
          </g>
        )}
      </g>
      {step >= 9 && <g className="part-hat"><g key={laugh} className={laugh ? "hat-hopping" : undefined}>{HEADGEAR[hat]}</g></g>}
    </g>
  );
}

export default function JollyRoger({ className, ...shape }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      <JollyShape {...shape} />
    </svg>
  );
}

// Step seven: far too realistic. Wait a minute.
function TaDa() {
  return (
    <g fill="#fff" stroke="#000" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M48 78L66 60L82 76L330 322L352 324L340 342L336 362L316 344L70 92L50 96ZM352 78L334 60L318 76L70 322L48 324L60 342L64 362L84 344L330 92L350 96Z" />
      <path d="M200 34C262 34 300 78 298 134C297 156 290 168 294 184C300 196 298 208 286 212L262 220L256 250H144L138 220L114 212C102 208 100 196 106 184C110 168 103 156 102 134C100 78 138 34 200 34Z" />
      <path d="M142 262L150 344C166 360 234 360 250 344L258 262L240 300H160Z" />
      <path fill="#000" d="M124 164C140 150 172 154 184 170C180 190 158 200 138 194C126 190 120 176 124 164ZM276 164C260 150 228 154 216 170C220 190 242 200 262 194C274 190 280 176 276 164ZM200 188L186 222L198 216L200 208L202 216L214 222Z" />
      <path d="M152 236V262L164 268L174 262V238M174 262L187 270L200 262V238M200 262L213 270L226 262V238M226 262L236 268L248 262V236M162 302L166 284L178 280L186 300M186 300L190 280H210L214 300M214 300L222 280L234 284L238 302" />
      <path fill="none" strokeWidth="4" d="M184 60L180 104M196 56V116M208 56L210 124M220 60L222 108M118 146L132 142M282 146L268 142M118 214L130 200M282 214L270 200M88 100L78 110M104 116L94 126M312 100L322 110M296 116L306 126" />
    </g>
  );
}
