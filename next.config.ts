import type { NextConfig } from "next";

// GitHub Pages serves this repo from /vinyl-scroll.
// BASE_PATH="" builds it for the site root instead (local preview, other hosts).
export const basePath = process.env.BASE_PATH ?? "/vinyl-scroll";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
