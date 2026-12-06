import type { NextConfig } from "next";

const backendOrigin = process.env.ORBIT_BACKEND_URL || "http://127.0.0.1:3001";

const nextConfig: NextConfig = {
  transpilePackages: ["orbit-observability"],
  images: {
    unoptimized: true,
  },
  experimental: {
    proxyClientMaxBodySize: "105mb",
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
