/** @type {import('next').NextConfig} */
console.log('VARIABLES FROM .env:', process.env.DATABASE_URL, process.env.JWT_SECRET);

const nextConfig = {
  // output: 'export',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
