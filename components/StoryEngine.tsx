"use client";

import { useEffect } from "react";
import { startVinyl } from "@/lib/engine";

/** Runs the scroll engine once the static scene is on the page. Renders nothing. */
export default function StoryEngine() {
  useEffect(() => startVinyl(), []);
  return null;
}
