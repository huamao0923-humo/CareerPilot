import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@careerpilot/shared'],
  outputFileTracingRoot: path.join(__dirname, '../..'),
};

export default nextConfig;
