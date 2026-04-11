import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/graphql",
        destination: process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8080/graphql",
      },
    ];
  },
};

export default nextConfig;
