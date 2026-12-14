const TRACK_GAPS = [92, 76, 61];

/**
 * The grooves and the gaps between tracks. They are concentric, so they never
 * need to turn: only the label does. Turning fine grooves made them shimmer.
 * `hi` draws them in em units, for the overlay that is scaled with font-size.
 */
export function Grooves({ hi = false }: { hi?: boolean }) {
  const u = hi ? "em" : "px";
  const size = hi ? "100%" : "214";
  return (
    <div
      style={{
        position: "absolute",
        inset: "0",
        borderRadius: "50%",
        background: `repeating-radial-gradient(circle,#0d0d0f 0 1.1${u},#1c1c20 1.1${u} 2.3${u})`,
        boxShadow: `inset 0 0 0 ${hi ? ".2em" : "2px"} #2c2c31`,
      }}
    >
      <svg width={size} height={size} viewBox="-107 -107 214 214" aria-hidden="true" style={{ display: "block" }}>
        {TRACK_GAPS.map((r) => (
          <circle key={r} r={r} fill="none" stroke="#2f2f35" strokeWidth="2" />
        ))}
      </svg>
    </div>
  );
}

/** The record label. `pathId` must be unique on the page (it carries the curved text). */
export function Label({ pathId, size, withPin = false }: { pathId: string; size?: number; withPin?: boolean }) {
  const s = size ?? "100%";
  return (
    <svg width={s} height={s} viewBox="-107 -107 214 214" aria-hidden="true" style={{ display: "block" }}>
      <defs>
        {withPin && (
          <radialGradient id="pinA" cx="38%" cy="35%">
            <stop offset="0" stopColor="#bdb6ab" />
            <stop offset="1" stopColor="#4f4a45" />
          </radialGradient>
        )}
        <path id={pathId} d="M27 0 A27 27 0 1 1 -27 0 A27 27 0 1 1 27 0" />
      </defs>

      <circle r="41" fill="#121215" />
      <circle r="35" fill="#8fa58a" />
      <path d="M-33.81 -9.06 A35 35 0 0 1 31.72 -14.79 Z" fill="#e9dcc5" />
      <circle cx="13" cy="16" r="4" fill="#e0aa52" />
      <text fontFamily="IBM Plex Mono, monospace" fontSize="5.2" letterSpacing=".8" fill="#1d0d08"><textPath href={`#${pathId}`}>VINYL · SIDE A · 33⅓ RPM · LP · STEREO ·</textPath></text>
      <text x="-18" y="13" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fontSize="15" fill="#1d0d08">A</text>


      {withPin && (
        <>
          <circle r="3" fill="#0b0a09" />
          <circle r="1.9" fill="url(#pinA)" />
        </>
      )}
    </svg>
  );
}
