/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keeps links to the old address working.
  async redirects() {
    return [{ source: '/classic', destination: '/', permanent: false }];
  },
};

module.exports = nextConfig;
