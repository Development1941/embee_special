import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DEMO_STORAGE: process.env.VERCEL ? "1" : "",
  },
};

export default nextConfig;
