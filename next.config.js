/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  serverExternalPackages: ['playwright-core', '@sparticuz/chromium'],
  outputFileTracingIncludes: {
    '/api/playground': ['./node_modules/@sparticuz/chromium/bin/**'],
  },
  htmlLimitedBots: /.*/,

  // Subtitle tracks are crawled as standalone URLs and show up in Search
  // Console as "Crawled - currently not indexed". Mark them noindex.
  async headers() {
    return [
      {
        source: '/:path*.vtt',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ];
  },
  images: {
    // Serve images as-is (no Vercel Image Optimization). The account's
    // optimization quota was returning HTTP 402; assets here are already
    // web-sized, so optimization isn't needed.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'user-images.githubusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'github-production-user-asset-6210df.s3.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'archive.smashing.media',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'miro.medium.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'github.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.licdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'opengraph.githubassets.com',
        pathname: '/**',
      },
    ],
  },
};
