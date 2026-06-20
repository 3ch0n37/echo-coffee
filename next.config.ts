import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a self-contained `.next/standalone` server for minimal production images.
  output: "standalone",
};

export default nextConfig;
