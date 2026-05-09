import type { NextConfig } from "next";

const baseConfig: NextConfig = {
    // No 'output: export' — Vercel handles deployment natively
    images: {
        unoptimized: true,
    },
};

// PWA — disabled in development, enabled in production
let exportedConfig: NextConfig = baseConfig;

try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const withPWA = require('next-pwa')({
        dest: 'public',
        register: true,
        skipWaiting: true,
        disable: process.env.NODE_ENV === 'development',
        runtimeCaching: [
            {
                urlPattern: /^https?.*/,
                handler: 'NetworkFirst',
                options: {
                    cacheName: 'life-dashboard-cache',
                    expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
                },
            },
        ],
    });
    exportedConfig = withPWA(baseConfig);
} catch {
    exportedConfig = baseConfig;
}

export default exportedConfig;
