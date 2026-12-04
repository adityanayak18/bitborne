import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/**
 * Static export so Capacitor can bundle the build into the native apps.
 * Pages named `page.dev.tsx` (the /dev QA pages) only exist under `next dev`, never in the shipped site.
 */
export default function config(phase) {
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    output: 'export',
    images: { unoptimized: true },
    trailingSlash: true,
    pageExtensions: dev ? ['dev.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  };
}
