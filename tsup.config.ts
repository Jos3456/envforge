import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/cli/index.ts'],
  format: ['cjs'],
  outDir: 'dist',
  clean: true,
  // Bundle all dependencies (no externals)
  noExternal: [/./],
  // Ensures the output file is executable
  shims: true,
});