/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '54321', // Supabase local storage port usually maps here? No, storage is via API.
        // Actually Supabase storage is served via Kong on 54321 usually.
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '54321',
      },
      {
        protocol: 'https',
        hostname: '**', // Allow external for now if user adds cover images from web
      }
    ],
  },
}

module.exports = nextConfig
