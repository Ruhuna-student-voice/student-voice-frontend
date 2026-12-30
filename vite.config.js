// defineConfig helps with auto-complete in the editor
import { defineConfig } from 'vite';
// React plugin for Vite
import react from '@vitejs/plugin-react';
// Tailwind plugin for Vite
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Turn on both plugins
  plugins: [react(), tailwindcss()],
});