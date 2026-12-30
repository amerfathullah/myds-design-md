import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Next.js looks for lockfiles in parent folders to guess the project's
    // root. Naming it makes the project build the same wherever it is.
    root: import.meta.dirname,
  },
};

export default nextConfig;
