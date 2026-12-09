import type { NextConfig } from "next";

// Static export for GitHub Pages: no server runtime, no image optimizer.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
};
export default config;
