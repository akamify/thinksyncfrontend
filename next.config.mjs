/** @type {import('next').NextConfig} */
const assetHosts = [
  process.env.NEXT_PUBLIC_ASSET_HOST,
  process.env.NEXT_PUBLIC_S3_HOSTNAME,
  process.env.NEXT_PUBLIC_MEDIA_HOST,
  "my-app-images-0565.s3.eu-north-1.amazonaws.com",
]
  .filter(Boolean)
  .map((value) => String(value).replace(/^https?:\/\//, "").replace(/\/.*$/, ""));

const uniqueAssetHosts = [...new Set(assetHosts)];

const nextConfig = {
  productionBrowserSourceMaps: true,

  distDir: process.env.DIST_DIR || ".next",

  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    remotePatterns: [
      ...uniqueAssetHosts.map((hostname) => ({
        protocol: "https",
        hostname,
        pathname: "/**",
      })),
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
