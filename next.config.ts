import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "http://localhost",
    "http://127.0.0.1",
    "http://192.168.1.7",
    "*"
  ],

  images:{
    domains: ["res.cloudinary.com"],
  }
  /* config options here */
};

export default nextConfig;
