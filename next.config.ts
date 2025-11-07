/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'images.tiendamia.com',
      'images-na.ssl-images-amazon.com',
      's3-us-west-2.amazonaws.com',
    ],
  },

  // 👇 Ignora errores de TypeScript en el build
  typescript: {
    ignoreBuildErrors: true,
  },

  // 👇 Ignora errores de ESLint durante el build
  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
