import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@ai-comic/shared'],
  output: 'standalone',
};

export default nextConfig;
