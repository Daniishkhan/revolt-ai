import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@rebolt/fixtures", "@rebolt/runtime", "@rebolt/spec"]
};

export default nextConfig;
