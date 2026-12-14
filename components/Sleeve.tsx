// The album sleeve: the front shows only the title, the back lists the melodies.

const TRACKS = [
  ["Melody 1", "3:12"],
  ["Melody 2", "4:05"],
  ["Melody 3", "3:48"],
  ["Melody 4", "2:57"],
  ["Melody 5", "4:21"],
  ["Melody 6", "3:33"],
  ["Melody 7", "4:10"],
  ["Melody 8", "3:02"],
];

function Tracks({ side }: { side: 0 | 1 }) {
  return (
    <>
      {TRACKS.slice(side * 4, side * 4 + 4).map(([title, time]) => (
        <div key={title} style={{ display: "flex", gap: "6px", alignItems: "baseline" }}>
          <span style={{ flex: 1 }}>{title}</span>
          <span style={{ opacity: 0.6 }}>{time}</span>
        </div>
      ))}
    </>
  );
}

export default function Sleeve() {
  return (
    <button id="cover" data-r="cover" className="btn p3" aria-label="Album sleeve: Vinyl. Tap to jump straight to the turntable." style={{position: "absolute", left: "95px", top: "124px", width: "230px", height: "230px", padding: "0", border: "0", background: "transparent", cursor: "pointer"}}>
      <div style={{position: "absolute", inset: "0", transform: "translateZ(1px)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderRadius: "3px", overflow: "hidden", background: "radial-gradient(120% 95% at 18% 8%,#dcc59f 0%,#d1b68b 52%,#bf9f71 100%)", boxShadow: "inset 0 0 0 1.5px rgba(75,34,54,.14)"}}>
        <div className="cvRec" style={{position: "absolute", left: "96px", top: "96px", width: "196px", height: "196px", borderRadius: "50%", background: "repeating-radial-gradient(circle,#2c1722 0 1.4px,#3b2030 1.4px 2.9px)", boxShadow: "-6px -6px 22px rgba(60,30,20,.35)"}}>
          <div style={{position: "absolute", inset: "34%", borderRadius: "50%", background: "conic-gradient(#e9dcc5 0 118deg,#8fa58a 118deg 300deg,#e39b94 300deg 360deg)"}} />
          <div style={{position: "absolute", left: "50%", top: "50%", width: "7px", height: "7px", margin: "-3.5px 0 0 -3.5px", borderRadius: "50%", background: "#2c1722"}} />
        </div>
        <div style={{position: "absolute", left: "96px", top: "96px", width: "196px", height: "196px", borderRadius: "50%", pointerEvents: "none", background: "conic-gradient(rgba(255,255,255,0) 0 110deg,rgba(255,255,255,.14) 135deg,rgba(255,255,255,0) 160deg 290deg,rgba(255,255,255,.14) 315deg,rgba(255,255,255,0) 340deg)"}} />
        <div className="cvMoon" style={{position: "absolute", left: "24px", top: "150px", width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(#e0aa52,#d9847b)"}} />
        <span className="cvStar" style={{left: "76px", top: "132px"}} /><span className="cvStar" style={{left: "38px", top: "110px", animationDelay: "-.9s"}} /><span className="cvStar" style={{left: "198px", top: "40px", animationDelay: "-1.7s"}} /><span className="cvStar" style={{left: "172px", top: "70px", animationDelay: "-2.3s"}} />
        <div style={{position: "absolute", left: "19px", top: "60px", width: "58px", height: "2px", borderRadius: "1px", background: "#e39b94"}} />
        <p style={{position: "absolute", left: "18px", top: "14px", margin: "0", textAlign: "left", font: "600 38px/1 Fraunces,Georgia,serif", letterSpacing: "-.01em", color: "#4b2236"}}>Vinyl</p>
        <div className="cvSweep" />
        <div data-r="glint" style={{position: "absolute", inset: "0", pointerEvents: "none"}} />
      </div>
      <div style={{position: "absolute", inset: "0", transform: "rotateY(180deg) translateZ(1px)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderRadius: "3px", overflow: "hidden", background: "radial-gradient(120% 95% at 82% 8%,#dcc6a0 0%,#ccb187 55%,#bf9f72 100%)", boxShadow: "inset 0 0 0 1.5px rgba(75,34,54,.14)", padding: "16px 16px 13px", display: "flex", flexDirection: "column", gap: "10px", color: "#4b2236", textAlign: "left"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px"}}><p style={{margin: "0", font: "600 20px/1 Fraunces,Georgia,serif"}}>Vinyl</p>
          <div style={{flex: "none", width: "26px", height: "26px", borderRadius: "50%", background: "repeating-radial-gradient(circle,#2c1722 0 1px,#3b2030 1px 2px)", position: "relative"}}><div style={{position: "absolute", inset: "32%", borderRadius: "50%", background: "conic-gradient(#e9dcc5 0 118deg,#8fa58a 118deg 300deg,#e39b94 300deg 360deg)"}} /></div></div>
        <div style={{height: "2px", width: "46px", borderRadius: "1px", background: "#e39b94"}} />
        <div style={{display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "12px", font: "9.5px/1.65 'IBM Plex Sans',sans-serif", whiteSpace: "nowrap"}}>
          <div><p style={{margin: "0 0 5px", font: "600 9px/1 'IBM Plex Mono',monospace", letterSpacing: ".12em", textTransform: "uppercase", color: "#5f7a5b"}}>Side A</p><Tracks side={0} /></div>
          <div><p style={{margin: "0 0 5px", font: "600 9px/1 'IBM Plex Mono',monospace", letterSpacing: ".12em", textTransform: "uppercase", color: "#5f7a5b"}}>Side B</p><Tracks side={1} /></div>
        </div>
        <div style={{marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "8px"}}>
          <p style={{margin: "0", font: "8.5px/1.45 'IBM Plex Mono',monospace", opacity: .75}}>Recorded in the attic, 2026<br />LP · 33⅓ RPM · stereo</p>
          <div style={{flex: "none", width: "44px", height: "22px", background: "repeating-linear-gradient(90deg,#4b2236 0 1px,transparent 1px 3px,#4b2236 3px 5px,transparent 5px 6px,#4b2236 6px 6.6px,transparent 6.6px 9px)", opacity: .75}} />
        </div>
      </div>
      <div style={{position: "absolute", left: "114px", top: "0", width: "2px", height: "230px", transform: "rotateY(90deg) translateZ(115px)", background: "#b89c72"}} />
      <div style={{position: "absolute", left: "114px", top: "0", width: "2px", height: "230px", transform: "rotateY(-90deg) translateZ(115px)", background: "#af9268"}} />
      <div style={{position: "absolute", left: "0", top: "114px", width: "230px", height: "2px", transform: "rotateX(90deg) translateZ(115px)", background: "#c2a77d"}} />
    </button>
  );
}
