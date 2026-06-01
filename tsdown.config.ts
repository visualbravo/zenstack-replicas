import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['./src/**/*.{ts,tsx}'],
  dts: true,
  format: ['cjs', 'esm'],
  unbundle: true,

  deps: {
    neverBundle: ['bun', '@zenstackhq/schema'],
  },

  exports: {
    devExports: '@zenstack-replicas/source',
    inlinedDependencies: false,
  },
})
