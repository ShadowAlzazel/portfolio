import { defineConfig } from 'vite'
import { sveltekit } from '@sveltejs/kit/vite'
import adapter from '@sveltejs/adapter-static'

// Every page is prerendered to plain HTML in dist/ (see src/routes).
export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({ pages: 'dist' }),
      files: { assets: 'public' },
    }),
  ],
})
