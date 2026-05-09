/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: true,

  distDir: process.env.DIST_DIR || ".next",

  typescript: {
    ignoreBuildErrors: true, // ⚠️ production me false rakhna better
  },

  eslint: {
    ignoreDuringBuilds: true, // ⚠️ production me false rakhna better
  },

  images: {
    // ✅ domains removed (deprecated)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "my-app-images-0565.s3.eu-north-1.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "images.pixabay.com",
      },
    ],
  },

  // ❌ REMOVE redirect (VERY IMPORTANT)
  async redirects() {
    return [];
  },

  webpack(config) {
    config.module.rules.push({
      test: /\.(jsx|tsx)$/,
      exclude: [/node_modules/],
      use: [
        {
          loader: "@dhiwise/component-tagger/nextLoader",
        },
      ],
    });

    return config;
  },
};

export default nextConfig;