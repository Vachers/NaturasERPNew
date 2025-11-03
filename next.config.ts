import type { NextConfig } from "next";

// 🚨 CRITICAL: SET PRISMA_DATABASE_URL WITH CORRECT FORMAT
// This must run before Prisma validates the schema during build
if (process.env.DATABASE_URL) {
  console.log('🚨 NEXT.JS CONFIG: Setting PRISMA_DATABASE_URL for Prisma Cloud compatibility');
  const originalUrl = process.env.DATABASE_URL;
  console.log('- Original DATABASE_URL protocol:', originalUrl.split('://')[0]);
  
  if (originalUrl.startsWith('postgresql://') || originalUrl.startsWith('postgres://')) {
    const fixedUrl = originalUrl.replace(/^postgres(ql)?:\/\//, 'prisma://');
    process.env.PRISMA_DATABASE_URL = fixedUrl;
    console.log('✅ NEXT.JS CONFIG: Set PRISMA_DATABASE_URL with Prisma Cloud format');
    console.log('- PRISMA_DATABASE_URL protocol:', fixedUrl.split('://')[0]);
    console.log('- Schema now uses env("PRISMA_DATABASE_URL") instead of env("DATABASE_URL")');
  } else if (originalUrl.startsWith('prisma://') || originalUrl.startsWith('prismapostgres://')) {
    process.env.PRISMA_DATABASE_URL = originalUrl;
    console.log('✅ NEXT.JS CONFIG: DATABASE_URL already in correct format, copied to PRISMA_DATABASE_URL');
  } else {
    console.log('⚠️ NEXT.JS CONFIG: Unknown DATABASE_URL format, copying as-is');
    process.env.PRISMA_DATABASE_URL = originalUrl;
  }
}

const nextConfig: NextConfig = {
  // ✅ VERCEL CDN OPTIMIZATION CONFIGURATION
  
  // 🚀 Performance & CDN Optimizations
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header
  generateEtags: true, // Generate ETags for caching
  
  // 🖼️ Advanced Image Optimization (Vercel CDN)
  images: {
    formats: ['image/webp', 'image/avif'], // Modern formats for better compression
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], // Responsive breakpoints
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384], // Icon and small image sizes
    minimumCacheTTL: 31536000, // 1 year cache TTL
    dangerouslyAllowSVG: true, // Allow SVG images
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // ⚡ Bundle Optimization
  experimental: {
    // optimizeCss: true, // Temporarily disabled - causes "critters" module error
    optimizeServerReact: true, // Server-side React optimization
    webVitalsAttribution: ['CLS', 'LCP'], // Core Web Vitals tracking
  },
  
  // 🗂️ Static Export & Caching
  output: 'standalone', // Optimized for Vercel deployment
  trailingSlash: false, // SEO optimization
  
  // 🔒 Security Headers (CDN-friendly)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          }
        ],
      },
      {
        // Static assets caching (Images, CSS, JS)
        source: '/(.*)\\.(ico|css|js|svg|jpg|jpeg|png|gif|webp|avif|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable' // 1 year cache
          }
        ],
      },
      {
        // API routes caching
        source: '/api/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=300, s-maxage=300' // 5 minutes cache
          }
        ],
      }
    ];
  },
  
  // 📦 Webpack Optimization
  webpack: (config, { dev, isServer }) => {
    if (!dev && !isServer) {
      // Production client-side optimizations
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
        },
      };
    }
    
    // SVG handling
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack']
    });
    
    return config;
  },
  
  // 🔄 Development vs Production settings
  typescript: {
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  eslint: {
    ignoreDuringBuilds: process.env.NODE_ENV === 'development',
  },
  reactStrictMode: process.env.NODE_ENV === 'production', // Enable in production
};

export default nextConfig;
