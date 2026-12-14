import Attic from "@/components/Attic";
import Captions from "@/components/Captions";
import CloseUp from "@/components/CloseUp";
import Record from "@/components/Record";
import Sleeve from "@/components/Sleeve";
import StoryEngine from "@/components/StoryEngine";
import TopBar from "@/components/TopBar";
import Turntable from "@/components/Turntable";

export default function Home() {
  return (
    <>
      <main>
        <section id="track" aria-label="The story of a record, told on scroll">
          <div id="stage">
            <TopBar />
            {/* the 3D world; the engine moves the camera by transforming #world */}
            <div id="persp">
              <div id="world" className="p3">
                <Turntable />
                <Record />
                <Sleeve />
              </div>
            </div>
            <CloseUp />
            <div id="dust" data-r="dust" aria-hidden="true" />
            <div id="fog" data-r="fog" />
            <Captions />
            <div id="rail" aria-hidden="true">
              <i data-r="rail" />
            </div>
            <Attic />
          </div>
        </section>
      </main>
      {/* darkness for the "Start over" jump */}
      <div id="crate" aria-hidden="true" />
      <StoryEngine />
    </>
  );
}
