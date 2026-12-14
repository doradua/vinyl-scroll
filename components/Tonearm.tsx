// The tonearm is drawn twice: in the 3D scene, and as a flat overlay that is
// mapped onto it with a homography when the camera is close (so it stays sharp).
// `hi` is the overlay version, sized by its container.

type Props = { hi?: boolean };
const size = (hi?: boolean) => (hi ? {} : { width: 60, height: 268 });

export function ArmShape({ hi }: Props) {
  return (
    <svg {...size(hi)} viewBox="0 0 60 268" aria-hidden="true" style={hi ? undefined : { display: "block", pointerEvents: "none" }}>
      <rect x="15" y="6" width="30" height="38" rx="7" fill="#2b2724" stroke="#5a524b" strokeWidth="2" />
      <rect x="26" y="40" width="8" height="22" fill="#bdb7ae" />
      <line x1="30" y1="60" x2="30" y2="218" stroke="#d3cec6" strokeWidth="7" strokeLinecap="round" />
      <line x1="28.5" y1="66" x2="28.5" y2="212" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" />
      <rect x="19" y="212" width="22" height="50" rx="3" fill="#26221f" />
      <rect x="23" y="228" width="14" height="28" rx="2" fill="#e39b94" />
      <path d="M41 220 q12 -2 16 -11" stroke="#d3cec6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="60" r="11" fill="#d9d4cc" stroke="#7b766f" strokeWidth="2" />

    </svg>
  );
}

export function ArmShadow({ hi }: Props) {
  return (
    <svg {...size(hi)} viewBox="0 0 60 268" aria-hidden="true" style={hi ? undefined : { display: "block" }}>
      <rect x="15" y="6" width="30" height="38" rx="7" fill="#000" />
      <line x1="30" y1="44" x2="30" y2="218" stroke="#000" strokeWidth="8" strokeLinecap="round" />
      <rect x="19" y="212" width="22" height="50" rx="3" fill="#000" />

    </svg>
  );
}

const CORNERS = [
  [-1, -1],
  [59, -1],
  [59, 267],
  [-1, 267],
];

/** Four invisible points at the arm's corners; the overlay is fitted to where they land on screen. */
export function Corners({ prefix }: { prefix: "a" | "s" }) {
  return (
    <>
      {CORNERS.map(([x, y], i) => (
        <i
          key={i}
          data-r={prefix + i}
          style={{ position: "absolute", left: `${x}px`, top: `${y}px`, width: "2px", height: "2px", pointerEvents: "none" }}
        />
      ))}
    </>
  );
}
