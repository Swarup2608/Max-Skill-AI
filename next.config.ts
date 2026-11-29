import type { NextConfig } from "next";

/**
 * Static export (hosted on Vercel at the domain root).
 * Only set NEXT_PUBLIC_BASE_PATH if the site is ever served from a subfolder,
 * e.g. NEXT_PUBLIC_BASE_PATH=/subfolder. On Vercel, leave it empty.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
