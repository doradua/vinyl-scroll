/** The text beside the scene; the engine fades each caption in and out with the scroll. */
export default function Captions() {
  return (
    <>
      <div className="cap" id="c0">
        <h2>Vinyl</h2>
        <p>A record you slide out of its sleeve, set on the platter and play from the very first groove.</p>
        <div className="cue"><span className="cueLine" aria-hidden="true"><i /></span><span className="cueTx">Scroll</span></div>
      </div>
      <div className="cap" id="c1">
        <h2>Flip the sleeve.</h2>
        <p>On the back: eight melodies, four on each side. Side A runs 14 minutes.</p>
      </div>
      <div className="cap" id="c2">
        <h2>Slide it out gently.</h2>
        <p>Hold it only by the edges, so no fingerprints end up in the grooves.</p>
      </div>
      <div className="cap" id="c3">
        <h2>Onto the platter.</h2>
        <p>Twelve inches of vinyl, side A up, lowered onto the spindle.</p>
      </div>
      <div className="cap" id="c4">
        <h2>The arm and the needle.</h2>
        <p>The needle settles into the first groove and the record starts to spin. You pick the speed: 33⅓ or 45.</p>
      </div>
      <div className="cap" id="c5">
        <h2 id="hint">Your turn.</h2>
        <p id="sub">The needle is on the record. Press Play, next to 33 and 45.</p>
        <div className="meta"><span id="time">00:00</span>{" "}/ 01:36 ·{" "}<span id="rpm">33⅓</span>{" "}rpm</div>
      </div>
      <div className="cap" id="c6">
        <h2>There’s more.</h2>
        <p>Look at the centre of the record. Keep scrolling.</p>
      </div>
    </>
  );
}
