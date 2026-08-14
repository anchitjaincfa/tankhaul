import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16: `eslint` is no longer a valid config key and `next lint` was removed.
  // `typedRoutes` graduated out of `experimental`.
  typedRoutes: false,
};

export default nextConfig;
