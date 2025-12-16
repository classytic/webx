import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';
import { createRequire } from 'node:module';

/**
 * ⚡ Classytic WebX Configuration
 *
 * WXT automatically generates manifest.json from your entrypoints!
 * Just drop files in src/entrypoints/ and they're wired up automatically.
 *
 * @see https://wxt.dev/guide/essentials/config.html
 */

const require = createRequire(import.meta.url);
const pkg = require('./package.json') as {
  displayName?: string;
  description?: string;
  version?: string;
};

export default defineConfig({
  // Source code location (contains `entrypoints/`)
  srcDir: 'src',

  // Enable React 19 support with Fast Refresh
  modules: ['@wxt-dev/module-react'],

  // Disable WXT auto-imports - we use explicit imports via @/webx for better DX
  // This keeps imports explicit and IDE-friendly while avoiding magic globals
  imports: false,

  // Vite configuration (Tailwind v4 uses Vite plugin)
  vite: () => ({
    plugins: [tailwindcss()],
  }),

  // ============================================
  // 📋 Extension Manifest
  // ============================================
  manifest: {
    // Extension identity (single source of truth is package.json)
    name: pkg.displayName ?? 'Classytic WebX',
    description: pkg.description ?? 'Next-gen browser extension framework by Classytic',
    version: pkg.version ?? '0.0.0',

    // Permissions - request only what you need
    permissions: [
      'storage', // For WXT storage API
      'activeTab', // Access current tab when user clicks extension
    ],

    // Host permissions - which sites can content scripts access
    // Uncomment and customize for your use case:
    // host_permissions: [
    //   'https://*.example.com/*',
    //   'https://api.your-backend.com/*',
    // ],

    // Extension icons
    icons: {
      16: 'icons/icon16.png',
      48: 'icons/icon48.png',
      128: 'icons/icon128.png',
    },
  },

  // ============================================
  // 🔧 Development Settings
  // ============================================
  webExt: {
    // Open these URLs when dev server starts
    startUrls: ['https://google.com'],

    // Browser to use for development
    // chromiumBinary: 'path/to/chrome',
    // firefoxBinary: 'path/to/firefox',
  },

  // ============================================
  // 📦 Build Settings
  // ============================================

  // Analyze bundle size (set to true to see visualization)
  // analysis: {
  //   enabled: true,
  // },

  // Zip settings for distribution
  zip: {
    // Exclude files from zip
    excludeSources: ['**/*.map'],
  },
});
