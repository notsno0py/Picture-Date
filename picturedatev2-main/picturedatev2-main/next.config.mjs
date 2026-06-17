import { protocol } from "socket.io-client";

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/dashboard/host",
        permanent: false,
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
      allowedOrigins: ["localhost:3000", "picturedate.live", "picturedate.xyz"],
    },
  },
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.picturedate.live",
      },
      {
        protocol: "https",
        hostname: "api.picturedate.xyz",
      },
    ],
  },
};

export default nextConfig;
