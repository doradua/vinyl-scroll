import { Grooves, Label } from "./RecordFace";
import { ArmShadow, ArmShape } from "./Tonearm";

/**
 * When the camera dives toward the label, the 3D record and arm are swapped for
 * these flat copies drawn at screen resolution and projected with the same perspective.
 */
export default function CloseUp() {
  return (
    <>
      <div data-r="hiSh" className="hiA" aria-hidden="true" style={{zIndex: 3, opacity: .38}}>
        <ArmShadow hi />
      </div>
      <div data-r="hiArm" className="hiA" aria-hidden="true" style={{zIndex: 4}}>
        <ArmShape hi />
      </div>
      <div id="hi" data-r="hi" aria-hidden="true">
        <Grooves hi />
        <div data-r="hiSpin" style={{position: "absolute", inset: "0", borderRadius: "50%"}}>
          <Label pathId="lp2" />
        </div>
        <div style={{position: "absolute", inset: "0", borderRadius: "50%", background: "conic-gradient(rgba(255,255,255,0) 0deg 112deg,rgba(255,255,255,.13) 135deg,rgba(255,255,255,0) 158deg 292deg,rgba(255,255,255,.13) 315deg,rgba(255,255,255,0) 338deg)", WebkitMask: "radial-gradient(circle,rgba(0,0,0,0) 0 35%,#000 37% 97%,rgba(0,0,0,0) 99%)", mask: "radial-gradient(circle,rgba(0,0,0,0) 0 35%,#000 37% 97%,rgba(0,0,0,0) 99%)"}} />
        <svg width="100%" height="100%" viewBox="-107 -107 214 214" aria-hidden="true" style={{position: "absolute", inset: "0", display: "block"}}>
          <defs><radialGradient id="pinB" cx="38%" cy="35%"><stop offset="0" stopColor="#bdb6ab" /><stop offset="1" stopColor="#4f4a45" /></radialGradient></defs>
          <circle r="3" fill="#0b0a09" />
          <circle data-r="hiPin" r="1.9" fill="url(#pinB)" />
        </svg>
      </div>
    </>
  );
}
