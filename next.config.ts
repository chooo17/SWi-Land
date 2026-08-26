import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // GSAP ships ESM + UMD; transpiling keeps the bonus plugins happy in RSC builds.
  transpilePackages: ["gsap", "ogl"],
};

export default nextConfig;
