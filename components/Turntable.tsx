import { ArmShadow, ArmShape, Corners } from "./Tonearm";

/** Play/pause, the motor LED and the speed switch, on the front edge of the deck. */
function Controls() {
  return (
    <div className="deckui" style={{position: "absolute", left: "14px", right: "14px", top: "286px", height: "46px", transform: "translateZ(1px)", display: "flex", alignItems: "center", gap: "10px"}}>
      <button id="play" className="btn" disabled aria-label="Play" style={{width: "46px", height: "46px", flex: "none", padding: "0", borderRadius: "50%", border: "2px solid #1c1815", background: "#6b5244", color: "#1d0d08", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 3px 0 #1c1815"}}>
        <svg data-r="icPause" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{display: "none"}}><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" /><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" /></svg>
        <svg data-r="icPlay" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5v15l12-7.5z" fill="currentColor" /></svg>
      </button>
      <div data-r="led" style={{width: "8px", height: "8px", flex: "none", borderRadius: "50%", background: "#3b211a"}} />
      <button className="btn spd" data-v="33" aria-pressed="true" aria-label="33 revolutions per minute">33</button>
      <button className="btn spd" data-v="45" aria-pressed="false" aria-label="45 revolutions per minute">45</button>
      <span style={{marginLeft: "auto", font: "12px/1 'IBM Plex Mono',monospace", color: "#e9d9c3", opacity: .7}}>rpm</span>
    </div>
  );
}

/** The turntable deck: plinth, platter, spindle, light rings, controls and the tonearm. */
export default function Turntable() {
  return (
    <div data-r="deck" className="p3" style={{position: "absolute", left: "30px", top: "440px", width: "360px", height: "340px", transform: "rotateX(50deg)"}}>
      <div style={{position: "absolute", inset: "0", borderRadius: "18px", background: "repeating-linear-gradient(176deg,rgba(0,0,0,0) 0 9px,rgba(0,0,0,.07) 9px 11px),linear-gradient(135deg,#71492e,#4b2e1d 55%,#341f14)", boxShadow: "0 40px 60px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(255,217,176,.16)"}} />
      <div style={{position: "absolute", left: "8px", top: "340px", width: "344px", height: "22px", transformOrigin: "50% 0", transform: "rotateX(-90deg)", background: "linear-gradient(#3a2215,#241309)"}} />
      <div style={{position: "absolute", left: "8px", top: "0", width: "344px", height: "22px", transformOrigin: "50% 0", transform: "rotateX(-90deg)", background: "#2a170d"}} />
      <div style={{position: "absolute", left: "0", top: "8px", width: "22px", height: "324px", transformOrigin: "0 50%", transform: "rotateY(90deg)", background: "linear-gradient(90deg,#3a2215,#241309)"}} />
      <div style={{position: "absolute", left: "338px", top: "8px", width: "22px", height: "324px", transformOrigin: "100% 50%", transform: "rotateY(-90deg)", background: "linear-gradient(270deg,#3a2215,#241309)"}} />
      <div className="p3" style={{position: "absolute", left: "15px", top: "25px", width: "250px", height: "250px", borderRadius: "50%", transform: "translateZ(1px)", background: "radial-gradient(circle,#19191b 0 82%,rgba(0,0,0,0) 82.5%),conic-gradient(from 30deg,#ece8e2,#8e8982,#dcd7cf,#7a756e,#ece8e2)", boxShadow: "0 6px 14px rgba(0,0,0,.45)"}}>
        <div data-r="plat" style={{position: "absolute", inset: "0"}}>
          <svg width="250" height="250" viewBox="0 0 250 250" aria-hidden="true" style={{display: "block"}}>
            <circle data-r="dots" cx="125" cy="125" r="116" fill="none" stroke="#3d3833" strokeWidth="4" strokeDasharray="2.6 7.52" />
            <circle cx="125" cy="125" r="86" fill="none" stroke="#242427" strokeWidth="3" />
            <circle cx="125" cy="125" r="58" fill="none" stroke="#242427" strokeWidth="3" />
            <rect x="190" y="122" width="16" height="6" rx="3" fill="#2a2a2e" />
          </svg>
        </div>
      </div>
      <div data-r="glow" style={{position: "absolute", left: "-35px", top: "-25px", width: "350px", height: "350px", borderRadius: "50%", transform: "translateZ(.5px)", opacity: 0, pointerEvents: "none", background: "radial-gradient(circle,rgba(227,155,148,.55),rgba(227,155,148,0) 68%)"}} />
      <div data-r="ring1" style={{position: "absolute", left: "15px", top: "25px", width: "250px", height: "250px", borderRadius: "50%", border: "2.5px solid #efb3ab", opacity: 0, pointerEvents: "none"}} />
      <div data-r="ring2" style={{position: "absolute", left: "15px", top: "25px", width: "250px", height: "250px", borderRadius: "50%", border: "1.5px solid #f1e3cf", opacity: 0, pointerEvents: "none"}} />
      <div data-r="recSh" style={{position: "absolute", left: "33px", top: "43px", width: "214px", height: "214px", borderRadius: "50%", opacity: 0, background: "radial-gradient(circle,rgba(0,0,0,.8) 58%,rgba(0,0,0,0) 71%)"}} />
      <div data-r="pin" style={{position: "absolute", left: "137px", top: "147px", width: "6px", height: "6px", borderRadius: "50%", transform: "translateZ(3px)", background: "radial-gradient(circle at 38% 35%,#bdb6ab,#4f4a45)"}} />
      <div style={{position: "absolute", left: "284px", top: "19px", width: "52px", height: "52px", borderRadius: "50%", transform: "translateZ(2px)", background: "radial-gradient(circle,#2a2622 0 44%,#d8d3cb 46%,#8e8982 80%,#1c1815 82%)"}} />
      <div style={{position: "absolute", left: "301px", top: "192px", width: "18px", height: "18px", borderRadius: "50%", transform: "translateZ(2px)", background: "radial-gradient(circle,#2a2622 0 30%,#d8d3cb 34%,#7b766f)"}} />
      <div data-r="mP" style={{position: "absolute", left: "309px", top: "44px", width: "2px", height: "2px", transform: "translateZ(12px)", pointerEvents: "none"}} />
      <div data-r="mX" style={{position: "absolute", left: "209px", top: "44px", width: "2px", height: "2px", transform: "translateZ(12px)", pointerEvents: "none"}} />
      <div data-r="mY" style={{position: "absolute", left: "309px", top: "144px", width: "2px", height: "2px", transform: "translateZ(12px)", pointerEvents: "none"}} />
      <Controls />
      <div data-r="lever" style={{position: "absolute", left: "338px", top: "84px", width: "7px", height: "30px", borderRadius: "3px", background: "linear-gradient(#e2ddd5,#8e8982)", transformOrigin: "50% 100%", transform: "translateZ(2px) rotateX(-12deg)"}} />
      <div data-r="spark" style={{position: "absolute", left: "0", top: "0", width: "22px", height: "22px", margin: "-11px 0 0 -11px", borderRadius: "50%", border: "2px solid #f6d8d2", boxShadow: "0 0 10px #e39b94", opacity: 0, pointerEvents: "none"}} />
      <div data-r="armSh" style={{position: "absolute", left: "280px", top: "-15px", width: "60px", height: "268px", transformOrigin: "30px 60px", opacity: .38, pointerEvents: "none"}}>
        <ArmShadow />
        <Corners prefix="s" />
      </div>
      <button id="arm" data-r="arm" className="btn" aria-label="Tonearm. Drag it onto the record, or tap it once to drop or lift the needle." style={{position: "absolute", left: "280px", top: "-15px", width: "60px", height: "268px", padding: "0", border: "0", background: "transparent", cursor: "grab", transformOrigin: "30px 60px"}}>
        <ArmShape />
        <Corners prefix="a" />
      </button>
    </div>
  );
}
