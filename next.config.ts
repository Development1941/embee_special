import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DEMO_STORAGE: process.env.VERCEL && !process.env.DATA_DIR ? "1" : "",
  },
};

export default nextConfig;
