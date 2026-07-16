import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // React <ViewTransition> for animated page transitions
    viewTransition: true,
  },
  turbopack: {
    // Silence workspace-root inference warning caused by a stray
    // package-lock.json in the parent directory.
    root: __dirname,
  },
};

export default nextConfig;
