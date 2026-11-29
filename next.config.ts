import type { NextConfig } from "next";

/**
 * Static export so the site can be hosted on GitHub Pages.
 * For a project page (username.github.io/repo) set NEXT_PUBLIC_BASE_PATH=/repo
 * when building. For a user page or custom domain, leave it empty.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
