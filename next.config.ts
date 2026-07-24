import type { NextConfig } from "next";

// Set by the Pages workflow to '/Howl-at-the-moon'; unset locally so dev and
// a domain-root deploy both serve from '/'. Keep in step with lib/asset.ts.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  // GitHub Pages is a static file host: no Next server, so no image optimiser.
  output: 'export',
  images: { unoptimized: true },
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
