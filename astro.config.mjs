// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Canonical production origin. Used for canonical/OG URLs so social previews
  // resolve absolutely rather than relative to whatever host served the page.
  site: 'https://zafril.my',

  // Astro's default ("auto") inlines stylesheets smaller than 4 kB. The shared
  // global stylesheet falls just under that threshold, which would change this
  // project's build output from an external, cacheable CSS asset to an inline
  // <style> block. Pin it to match the pre-refactor output.
  build: {
    inlineStylesheets: 'never',
  },

  vite: {
    build: {
      // Vite's default CSS target drops vendor prefixes it considers redundant.
      // The glass surfaces rely on `-webkit-backdrop-filter` for Safari < 18
      // (iOS 17 and earlier), so target Safari 15 to keep the prefix.
      cssTarget: ['chrome100', 'edge100', 'firefox100', 'safari15'],
    },
  },
});
