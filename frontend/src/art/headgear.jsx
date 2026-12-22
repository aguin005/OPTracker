// "And if you draw a straw hat on it, you get Luffy's flag." So every other
// arc gets a flag of its own by drawing something else on the same skull. The
// skull spans 96 to 304 across, its eyes sit at 177 and hats rest around 128.
// Outlines come from the group these are drawn in.
export const HEADGEAR = {
  straw: (
    <g transform="rotate(-2 200 130)">
      <path fill="#ffcb2e" stroke="none" d="M92 128C88 66 132 26 200 26C268 26 312 66 308 128Z" />
      <path fill="#e8a012" stroke="none" d="M308 128C312 66 268 26 210 26C262 44 282 84 278 128Z" />
      <path fill="none" d="M92 128C88 66 132 26 200 26C268 26 312 66 308 128Z" />
      <path fill="#e0262d" d="M91 128C90 112 92 100 95 90C160 104 240 104 305 90C308 100 310 112 309 128Z" />
      <path fill="none" d="M142 58L136 70M164 50L160 63M187 47L185 60" />
      <path fill="#ffcb2e" d="M42 134C42 125 50 122 60 122H340C350 122 358 125 358 134C358 145 346 148 334 148H66C54 148 42 145 42 134Z" />
    </g>
  ),
  // A clown's nose and cap
  "east-blue": (
    <>
      <path fill="#ffcb2e" d="M94 136C92 70 138 40 200 40C262 40 308 70 306 136C240 118 160 118 94 136Z" />
      <path fill="#e0262d" d="M150 48C136 70 130 96 131 126L176 122C174 92 178 64 186 41C172 41 160 44 150 48ZM250 48C264 70 270 96 269 126L224 122C226 92 222 64 214 41C228 41 240 44 250 48Z" />
      <circle cx="200" cy="34" r="22" fill="#fff" />
      <circle cx="200" cy="216" r="27" fill="#e0262d" />
    </>
  ),
  // A desert crown
  alabasta: (
    <>
      <path fill="#ffcb2e" d="M92 140L76 44L134 88L200 22L266 88L324 44L308 140C240 122 160 122 92 140Z" />
      <circle cx="200" cy="90" r="17" fill="#e0262d" />
      <path fill="none" d="M96 112C160 96 172 98 176 98M304 112C240 96 228 98 224 98" />
    </>
  ),
  // A halo and wings
  skypiea: (
    <>
      <path fill="#fff" d="M98 132C60 132 24 104 14 62C34 72 46 72 60 68C52 58 50 48 52 38C74 60 104 70 112 100ZM302 132C340 132 376 104 386 62C366 72 354 72 340 68C348 58 350 48 348 38C326 60 296 70 288 100Z" />
      <path fill="#ffcb2e" fillRule="evenodd" d="M200 12C250 12 280 22 280 36C280 50 250 60 200 60C150 60 120 50 120 36C120 22 150 12 200 12ZM200 29C166 29 148 32 148 36C148 40 166 43 200 43C234 43 252 40 252 36C252 32 234 29 200 29Z" />
    </>
  ),
  // The sea train conductor's cap
  water7: (
    <>
      <path fill="#e0262d" d="M88 96C66 82 72 48 104 42C160 28 240 28 296 42C328 48 334 82 312 96Z" />
      <path fill="#ffcb2e" d="M92 96H308V126C240 112 160 112 92 126Z" />
      <path d="M92 126C160 110 240 110 308 126C326 134 324 146 312 146C240 130 160 130 88 146C76 146 74 134 92 126Z" />
      <circle cx="200" cy="82" r="22" fill="#fff" />
    </>
  ),
  // Stitches, bolts and a bad haircut
  "thriller-bark": (
    <>
      <path fill="#ffcb2e" d="M62 176H98V212H62ZM302 176H338V212H302Z" />
      <path fill="#e0262d" d="M96 140L98 92C108 56 150 38 200 38C250 38 292 56 302 92L304 140L274 108L250 132L226 104L200 128L174 104L150 132L126 108Z" />
      <path fill="none" d="M110 206L146 232M116 226L128 208M130 236L142 218" />
    </>
  ),
  // A bandana and the biggest moustache on the sea
  "summit-war": (
    <>
      <path fill="#e0262d" d="M92 142C88 80 134 50 200 50C266 50 312 80 308 142C240 118 160 118 92 142Z" />
      <path fill="#ffcb2e" d="M92 142C160 118 240 118 308 142L306 116C240 94 160 94 94 116Z" />
      <path fill="#fff" d="M200 226C166 214 120 226 96 196C78 206 56 196 44 168C40 226 84 272 140 270C168 270 190 262 200 250C210 262 232 270 260 270C316 272 360 226 356 168C344 196 322 206 304 196C280 226 234 214 200 226Z" />
    </>
  ),
  // A fin on top, fins for ears, and gills
  "fishman-island": (
    <>
      <path fill="#e0262d" d="M112 100C118 58 152 20 214 8C208 24 212 34 226 40C250 48 276 72 288 100C232 62 168 62 112 100Z" />
      <path fill="none" d="M158 74L172 44M196 68L202 30M236 74L232 56" />
      <path fill="#ffcb2e" d="M298 128L350 104L340 142L366 162L336 176L342 210L296 194C304 172 305 150 298 128ZM102 128L50 104L60 142L34 162L64 176L58 210L104 194C96 172 95 150 102 128Z" />
      <path fill="none" d="M116 216L134 206M126 230L142 220M284 216L266 206M274 230L258 220" />
    </>
  ),
  // Very expensive sunglasses
  dressrosa: (
    <>
      <path fill="#ffcb2e" d="M96 138C96 78 142 50 200 50C258 50 304 78 304 138C290 104 276 98 262 118C250 88 232 88 222 112C210 84 190 84 178 112C168 88 150 88 138 118C124 98 110 104 96 138Z" />
      <path fill="#e0262d" d="M72 132C116 138 154 150 188 166H212C246 150 284 138 328 132C326 184 300 216 258 212C230 210 214 194 208 180H192C186 194 170 210 142 212C100 216 74 184 72 132Z" />
      <path fill="none" stroke="#fff" d="M102 160C106 176 114 186 126 190M288 156C288 166 284 174 278 180" />
    </>
  ),
  // Icing, with candles
  "whole-cake": (
    <>
      <path fill="#ffcb2e" d="M130 20H158V72H130ZM186 8H214V66H186ZM242 20H270V72H242Z" />
      <path fill="#e0262d" d="M94 138C88 84 136 54 200 54C264 54 312 84 306 138C304 158 280 158 276 138C272 122 254 122 250 134C244 152 222 150 220 134C216 118 188 118 184 134C180 158 152 156 150 136C146 122 128 122 124 138C120 158 96 158 94 138Z" />
      <path fill="none" stroke="#fff" d="M136 92L146 88M184 82L196 84M236 86L246 92M268 104L276 110" />
    </>
  ),
  // A samurai's helmet
  wano: (
    <>
      <path fill="#e0262d" d="M94 126C92 68 138 40 200 40C262 40 308 68 306 126L352 158C340 172 324 174 306 166L298 138C240 118 160 118 102 138L94 166C76 174 60 172 48 158Z" />
      <path fill="#ffcb2e" d="M200 118C150 112 112 74 116 8C134 58 162 80 200 80C238 80 266 58 284 8C288 74 250 112 200 118Z" />
      <circle cx="200" cy="98" r="15" fill="#fff" />
    </>
  ),
  // Half an eggshell and an antenna
  egghead: (
    <>
      <path fill="none" d="M200 44V20" />
      <circle cx="200" cy="16" r="15" fill="#e0262d" />
      <path fill="#ffcb2e" d="M92 134C90 74 138 40 200 40C262 40 310 74 308 134L280 112L254 138L226 110L200 136L174 110L146 138L120 112Z" />
      <path fill="none" d="M136 82C146 70 158 64 172 62" />
    </>
  ),
  // A giant's helmet
  elbaf: (
    <>
      <path fill="#fff" d="M104 116C52 118 20 78 32 14C50 50 78 62 118 68ZM296 116C348 118 380 78 368 14C350 50 322 62 282 68Z" />
      <path fill="#ffcb2e" d="M94 124C94 66 138 36 200 36C262 36 306 66 306 124Z" />
      <path fill="#e0262d" d="M184 37H216V124H184ZM84 116H316V146H84Z" />
      <path fill="none" stroke="#fff" d="M116 131H117M158 131H159M200 131H201M242 131H243M284 131H285" />
    </>
  ),
};
