import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Local dev runs at the root; production builds and previews are served
// from the GitHub Pages project URL: https://damijanaku.github.io/kavica-maribor/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/kavica-maribor/' : '/',
}))
