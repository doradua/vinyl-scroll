import StartOver from "./StartOver";

/**
 * The attic behind the label hole: piano, drums, double bass and guitar playing on
 * their own (CSS animations), a lamp and a REC sign. The engine fits the viewBox to the screen.
 */
export default function Attic() {
  return (
    <div id="egg" data-r="egg">
      <div data-r="veil" style={{position: "absolute", inset: "0", zIndex: 6, background: "#0b0a09", pointerEvents: "none"}} />
      <div id="room" data-r="room">
        <svg data-r="roomSvg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="lc" x1="0" y1="96" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffe2a8" stopOpacity=".34" /><stop offset="1" stopColor="#ffe2a8" stopOpacity="0" /></linearGradient>
            <radialGradient id="lg" cx="118" cy="104" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffcf7a" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
            <pattern id="wp" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#5a3a24" /><rect width="2" height="14" fill="#4e321f" /></pattern>
          </defs>
          <rect x="-1000" y="-2000" width="2400" height="2400" fill="url(#wp)" />
          <polygon points="-1000,-2000 150,-2000 150,-300 0,120 -1000,120" fill="#2a1a12" />
          <polygon points="1400,-2000 250,-2000 250,-300 400,120 1400,120" fill="#2a1a12" />
          <circle cx="200" cy="78" r="36" fill="#0f302e" />
          <circle cx="214" cy="66" r="7" fill="#f1e3cf" />
          <circle cx="190" cy="92" r="1.2" fill="#f1e3cf" /><circle cx="182" cy="62" r="1" fill="#f1e3cf" /><circle cx="222" cy="96" r="1" fill="#f1e3cf" />
          <circle cx="200" cy="78" r="36" fill="none" stroke="#22150e" strokeWidth="6" />
          <path d="M200 42v72M164 78h72" stroke="#22150e" strokeWidth="4" />
          <rect x="-1000" y="228" width="2400" height="600" fill="#6b4329" />
          <path d="M-1000 246h2400M-1000 266h2400M-1000 286h2400M-1000 306h2400" stroke="#5a3820" strokeWidth="2" />
          <ellipse cx="205" cy="246" rx="170" ry="16" fill="#8a3524" />
          <ellipse cx="205" cy="246" rx="152" ry="11" fill="none" stroke="#8a4a62" strokeWidth="2" strokeDasharray="4 5" />
          <g className="lamp"><rect x="-400" y="-300" width="1200" height="800" fill="url(#lg)" /><polygon points="104,96 132,96 190,250 46,250" fill="url(#lc)" /><line x1="118" y1="-2000" x2="118" y2="80" stroke="#1c1412" strokeWidth="2" /><ellipse cx="118" cy="96" rx="8" ry="4.5" fill="#fff3d6" /><polygon points="101,96 135,96 125,78 111,78" fill="#c98f3d" /><polygon points="111,78 125,78 127,83 109,83" fill="#a8742c" /><path d="M101 96h34" stroke="#7d5420" strokeWidth="2" strokeLinecap="round" /></g>
          {/* REC sign: the session is being recorded */}
          <g transform="translate(0 36)"><rect x="54" y="64" width="34" height="13" rx="3" fill="#24160f" stroke="#8a4a62" strokeWidth="1.2" />
            <circle className="blink" cx="62" cy="70.5" r="2.6" fill="#d9604a" />
            <text x="67" y="73.4" fontFamily="IBM Plex Mono, monospace" fontSize="7.5" fontWeight="600" fill="#e9dcc5" letterSpacing=".5">REC</text></g>
          {/* microphone on a black stand, next to the piano */}
          <g>
            <path d="M22 238l-10 2M22 238l10 2M22 238l0 3" stroke="#14100e" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="21" y="150" width="2" height="88" fill="#14100e" />
            <rect x="20" y="186" width="4" height="4" rx="1" fill="#2a2326" />
            <g transform="rotate(22 22 150)">
              <rect x="20.6" y="146" width="2.8" height="6" rx="1" fill="#2a2326" />
              <path d="M20 146l-.6-12h5.2l-.6 12Z" fill="#14100e" />
              <circle cx="22" cy="130" r="5" fill="#3d373a" />
              <path d="M17.6 128h8.8M17.2 131h9.6M18 134h8" stroke="#5a5357" strokeWidth=".7" />
              <circle cx="20.4" cy="128" r="1.4" fill="#8e8982" opacity=".55" />
            </g>
          </g>
          {/* upright piano, seen from the front */}
          <g>
            <rect x="38" y="127" width="94" height="7" rx="2" fill="#1f1410" />
            <rect x="42" y="133" width="86" height="54" fill="#2e1d15" />
            <rect x="48" y="139" width="74" height="42" rx="2" fill="#26170f" />
            <g transform="rotate(-3 85 166)"><rect x="69" y="153" width="32" height="25" fill="#efe6d6" />
              <path d="M72 158h26M72 162h26M72 166h26M72 170h26M72 174h20" stroke="#a89a88" strokeWidth=".6" /></g>
            <rect x="38" y="185" width="94" height="11" rx="1" fill="#2e1d15" />
            <rect x="42" y="187" width="86.0" height="7" fill="#f4ede2" />
            <rect className="kp" style={{animationDelay: "0.00s"}} x="76.7" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" /><rect className="kp" style={{animationDelay: "-0.40s"}} x="85.3" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" /><rect className="kp" style={{animationDelay: "-0.80s"}} x="93.9" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" /><rect className="kp" style={{animationDelay: "-1.20s"}} x="81.0" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" /><rect className="kp" style={{animationDelay: "-0.20s"}} x="106.8" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" /><rect className="kp" style={{animationDelay: "-0.60s"}} x="63.8" y="191.4" width="3.7" height="2.6" fill="#bfb3a2" />
            <path d="M46.3 187v7M50.6 187v7M54.9 187v7M59.2 187v7M63.5 187v7M67.8 187v7M72.1 187v7M76.4 187v7M80.7 187v7M85.0 187v7M89.3 187v7M93.6 187v7M97.9 187v7M102.2 187v7M106.5 187v7M110.8 187v7M115.1 187v7M119.4 187v7M123.7 187v7" stroke="#bdb2a3" strokeWidth=".5" />
            <rect x="45.1" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="49.4" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="58.0" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="62.3" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="66.6" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="75.2" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="79.5" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="88.1" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="92.4" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="96.7" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="105.3" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="109.6" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="118.2" y="187" width="2.4" height="4.3" fill="#141012" /><rect x="122.5" y="187" width="2.4" height="4.3" fill="#141012" />
            <rect x="38" y="194" width="94" height="3" fill="#1f1410" />
            <rect x="44" y="197" width="82" height="38" fill="#2a1a12" />
            <rect x="50" y="202" width="70" height="28" rx="2" fill="#24160f" />
            <rect x="38" y="234" width="11" height="4" rx="1" fill="#2e1d15" /><rect x="121" y="234" width="11" height="4" rx="1" fill="#2e1d15" />
            <path d="M77 233h5M84 233h5M91 233h5" stroke="#c98f3d" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="60" y="206" width="50" height="7" rx="2" fill="#4a2e1d" /><rect x="60" y="206" width="50" height="2" rx="1" fill="#5c3a25" />
            <path d="M65 213v26M105 213v26" stroke="#2e1d15" strokeWidth="3" />
          </g>
          {/* drum kit, seen from the front and slightly above */}
          <g>
            <path d="M184 163v75M184 238l-8 2M184 238l8 2M272 168v70M272 238l-8 2M272 238l8 2" stroke="#1c1412" strokeWidth="2" />
            <ellipse className="cym" cx="184" cy="161" rx="16" ry="3" fill="#d9b45a" transform="rotate(-8 184 161)" />
            <ellipse className="cym c2" cx="271" cy="166" rx="18" ry="3" fill="#d9b45a" transform="rotate(7 271 166)" />
            <path d="M212 190v-6M199 184l13 2M225 184l-13 2" stroke="#8e8982" strokeWidth="2" />
            <rect x="188" y="176" width="22" height="14" rx="2" fill="#4b2236" /><path d="M188 186h22" stroke="#cfc8bf" strokeWidth="1" /><ellipse cx="199" cy="176" rx="11" ry="3" fill="#f4ede2" />
            <rect x="214" y="176" width="22" height="14" rx="2" fill="#4b2236" /><path d="M214 186h22" stroke="#cfc8bf" strokeWidth="1" /><ellipse cx="225" cy="176" rx="11" ry="3" fill="#f4ede2" />
            <path d="M243 224l-2 15M263 224l2 15" stroke="#1c1412" strokeWidth="2" />
            <rect x="240" y="198" width="26" height="27" rx="2" fill="#4b2236" /><path d="M240 220h26" stroke="#cfc8bf" strokeWidth="1" /><ellipse cx="253" cy="198" rx="13" ry="3.4" fill="#f4ede2" />
            <circle cx="212" cy="214" r="25" fill="#4b2236" />
            <g className="kick"><circle cx="212" cy="214" r="21" fill="#efe6d6" />
              <circle cx="212" cy="214" r="9" fill="none" stroke="#c98f3d" strokeWidth="2.5" /><circle cx="212" cy="214" r="3" fill="#8fa58a" /></g>
            <path d="M193 233l-5 6M231 233l5 6" stroke="#cfc8bf" strokeWidth="2" />
            <path d="M154 187v51M154 238l-8 2M154 238l8 2" stroke="#1c1412" strokeWidth="2" />
            <ellipse cx="154" cy="190" rx="12" ry="2.4" fill="#b8953f" /><ellipse className="hh" cx="154" cy="186.5" rx="12" ry="2.6" fill="#d9b45a" />
          </g>
          {/* double bass, resting on its stand */}
          <g>
            <path d="M300 240h26M305 233q9 7 18 0" fill="none" stroke="#1c1412" strokeWidth="2.4" strokeLinecap="round" />
            <g transform="rotate(-8 314 240) translate(-4 0)">
              <path d="M318 166C306 166 302 176 305 186C307 192 302 194 300 202C296 216 304 236 318 236C332 236 340 216 336 202C334 194 329 192 331 186C334 176 330 166 318 166Z" fill="#9b5a2e" stroke="#5a3018" strokeWidth="1.5" />
              <path d="M309 194q-3 6 0 12M327 194q3 6 0 12" fill="none" stroke="#2a1a12" strokeWidth="1.6" strokeLinecap="round" />
              <rect x="313" y="205" width="10" height="3" fill="#e9dcc5" />
              <polygon points="315,212 321,212 320,230 316,230" fill="#1c1412" />
              <rect x="316" y="108" width="4" height="98" rx="1" fill="#1c1412" />
              <path className="vib" d="M317 110v102M319 110v102" stroke="#e9dcc5" strokeWidth=".5" />
              <circle cx="318" cy="104" r="4.5" fill="#6b3a1c" /><path d="M314 112h-3M322 112h3M314 117h-3M322 117h3" stroke="#c9c2b8" strokeWidth="1.5" />
              <path d="M318 236v5" stroke="#c9c2b8" strokeWidth="1.6" />
            </g>
          </g>
          {/* classical guitar, on its stand */}
          <g>
            <path d="M354 238l-11 2M354 238l11 2M354 238v-8" stroke="#1c1412" strokeWidth="2" strokeLinecap="round" />
            <g transform="rotate(7 354 236)">
              <path d="M343 226q11 7 22 0" fill="none" stroke="#1c1412" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M354 186C345 186 343 192 344 198C345 202 340 205 340 215C340 225 346 230 354 230C362 230 368 225 368 215C368 205 363 202 364 198C365 192 363 186 354 186Z" fill="#e0aa63" stroke="#8a5a2e" strokeWidth="1.4" />
              <circle cx="354" cy="204" r="5.6" fill="none" stroke="#8a5a2e" strokeWidth="1.6" strokeDasharray="1.4 1" />
              <circle cx="354" cy="204" r="4.4" fill="#2a1a12" />
              <rect x="347" y="219" width="14" height="3" rx="1" fill="#3a2417" />
              <rect x="352.2" y="153" width="3.6" height="34" fill="#4a2e1d" />
              <path d="M352.2 158h3.6M352.2 163h3.6M352.2 168h3.6M352.2 173h3.6M352.2 178h3.6" stroke="#c9c2b8" strokeWidth=".5" />
              <rect x="351" y="139" width="6" height="15" rx="1" fill="#3a2417" />
              <rect x="352.6" y="142" width="1" height="9" fill="#14100e" /><rect x="354.4" y="142" width="1" height="9" fill="#14100e" />
              <path d="M351 143h-2M351 147h-2M351 151h-2M357 143h2M357 147h2M357 151h2" stroke="#e9dcc5" strokeWidth="1.3" />
              <path className="vib v2" d="M353.2 150v70M354.8 150v70" stroke="#f4ede2" strokeWidth=".4" />
            </g>
          </g>
          <g fill="#ffe2a8"><path className="note" transform="translate(-40 6)" d="M100 140v-18l12-3v16a4 4 0 1 1-2-3.5V124l-8 2v16a4 4 0 1 1-2-2z" /><path className="note n2" d="M210 120v-16a4 4 0 1 1-2-3.5V86l8 4-1 3-5-2z" /><path className="note n3" d="M290 110v-16a4 4 0 1 1-2-3.5V76l8 4-1 3-5-2z" /></g>
        </svg>
      </div>
      <StartOver />
    </div>
  );
}
