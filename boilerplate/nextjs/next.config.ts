import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Sends the not-found page, `src/app/global-not-found.tsx`, complete
    globalNotFound: true,
  },
  turbopack: {
    // Next.js looks for lockfiles in parent folders to guess the project's
    // root. Naming it makes the project build the same wherever it is.
    root: import.meta.dirname,
  },
};

export default nextConfig;
