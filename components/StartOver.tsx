// The finale: a small record wrapped in "START OVER", and a way back to the portfolio.

// Three phrases and three stars, each at its own place on the circle, so the gaps are always even.
const WORDS = [8.333, 41.667, 75];
const STARS = [25, 58.333, 91.667];

function Ring() {
  return (
    <svg className="agTxt" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id="agp" d="M100 100m-86 0a86 86 0 1 1 172 0a86 86 0 1 1 -172 0" />
      </defs>
      <text fontFamily="IBM Plex Mono, monospace" fontSize="13" fontWeight="500" fill="#f1e7da" letterSpacing="1.5" textAnchor="middle">
        {WORDS.map((o) => (
          <textPath key={"w" + o} href="#agp" startOffset={`${o}%`}>
            START OVER
          </textPath>
        ))}
        {STARS.map((o) => (
          <textPath key={"s" + o} href="#agp" startOffset={`${o}%`}>
            ✦
          </textPath>
        ))}
      </text>
    </svg>
  );
}

export default function StartOver() {
  return (
    <div id="fin" data-r="fin">
      <button id="again" className="btn again" aria-label="Start over">
        <Ring />
        <span className="agDisc" aria-hidden="true"><span className="agLab" /></span>
      </button>
      <div className="finLinks"><a className="back" href="https://doradua.github.io">Back to portfolio</a></div>
    </div>
  );
}
