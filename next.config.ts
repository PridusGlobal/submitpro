import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mammoth (Word file reader) runs on the server only
  serverExternalPackages: ["mammoth"],
};

export default nextConfig;
