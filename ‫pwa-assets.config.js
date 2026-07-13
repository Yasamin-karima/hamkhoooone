// pwa-assets.config.js
import { defineConfig, minimalPreset } from '@elegantapp/pwa-asset-generator';

export default defineConfig([
  {
    ...minimalPreset,
    images: ['public/logo.svg'],
  },
]);