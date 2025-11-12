import type { NextConfig } from "next";
import { DEV_PORT } from "./src/config/port";

const nextConfig: NextConfig = {
  /* config options here */
  // Port configuration is handled via CLI flag in package.json
  // This config documents our centralized port for reference
  env: {
    DEV_PORT: DEV_PORT.toString(),
  },
};

export default nextConfig;
