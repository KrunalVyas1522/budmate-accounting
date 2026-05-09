const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@budmate/shared'],
  images: {
    domains: ['localhost'],
  },
  env: {
    API_URL: process.env.API_URL || 'http://localhost:3001',
  },
  // eslint: {
  //   // Warning: This allows production builds to successfully complete 
  //   // even if your project has ESLint errors.
  //   ignoreDuringBuilds: true,
  // },

};

module.exports = withPWA(nextConfig);
