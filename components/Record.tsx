import { Grooves, Label } from "./RecordFace";

/** The record in the 3D scene. Only the label (`spin`) turns. */
export default function Record() {
  return (
    <div data-r="rec" className="p3" aria-hidden="true" style={{position: "absolute", left: "103px", top: "503px", width: "214px", height: "214px", borderRadius: "50%", pointerEvents: "none"}}>
      <div style={{position: "absolute", inset: "0", borderRadius: "50%", background: "#0b0b0d", boxShadow: "inset 0 0 0 1px #2c2c31", transform: "translateZ(-0.6px)"}} />
      <Grooves />
      <div data-r="spin" style={{position: "absolute", inset: "0", borderRadius: "50%"}}>
        <Label pathId="lp" size={214} withPin />
      </div>
      <div data-r="sheen" style={{position: "absolute", inset: "0", borderRadius: "50%", pointerEvents: "none", background: "conic-gradient(rgba(255,255,255,0) 0deg 112deg,rgba(255,255,255,.17) 135deg,rgba(255,255,255,0) 158deg 292deg,rgba(255,255,255,.17) 315deg,rgba(255,255,255,0) 338deg)", WebkitMask: "radial-gradient(circle,rgba(0,0,0,0) 0 35%,#000 37% 97%,rgba(0,0,0,0) 99%)", mask: "radial-gradient(circle,rgba(0,0,0,0) 0 35%,#000 37% 97%,rgba(0,0,0,0) 99%)"}} />
      <div data-r="glare" style={{position: "absolute", inset: "0", borderRadius: "50%", pointerEvents: "none"}} />
      <i data-r="q0" style={{position: "absolute", left: "6px", top: "6px", width: "2px", height: "2px", pointerEvents: "none"}} />
      <i data-r="q1" style={{position: "absolute", left: "206px", top: "6px", width: "2px", height: "2px", pointerEvents: "none"}} />
      <i data-r="q2" style={{position: "absolute", left: "206px", top: "206px", width: "2px", height: "2px", pointerEvents: "none"}} />
      <i data-r="q3" style={{position: "absolute", left: "6px", top: "206px", width: "2px", height: "2px", pointerEvents: "none"}} />
    </div>
  );
}
