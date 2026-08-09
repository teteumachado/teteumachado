import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['source/index.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  clean: true,
  sourcemap: true,
  noExternal: [
    '@workspace/auth',
    '@workspace/database',
    '@workspace/transactional',
  ],
  external: ['pg'],
  alias: {
    '@config': './source/lib/config.ts',
  },
})
