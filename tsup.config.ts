/// <reference types="node" />
import { copyFileSync } from 'node:fs'
import { defineConfig, type Options } from 'tsup'

type Plugin = NonNullable<Options['esbuildPlugins']>[number]

const keepEntriesSeparate: Plugin = {
  name: 'lightwallet-kit-entries',
  setup(build) {
    const ext = build.initialOptions.format === 'cjs' ? '.cjs' : '.js'
    build.onResolve({ filter: /^\.\/(client|config)$/ }, (args) => {
      if (!/[\\/]src[\\/]index\.ts$/.test(args.importer)) return undefined
      return { path: `./${args.path.slice(2)}${ext}`, external: true }
    })
  },
}

export default defineConfig({
  entry: { index: 'src/index.ts', client: 'src/client.ts', config: 'src/config.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  target: 'es2020',
  loader: { '.svg': 'dataurl' },
  splitting: false,
  treeshake: false,
  minify: true,
  keepNames: true,
  sourcemap: false,
  clean: false,
  outExtension: ({ format }) => ({ js: format === 'cjs' ? '.cjs' : '.js' }),
  esbuildPlugins: [keepEntriesSeparate],
  onSuccess: async () => {
    for (const file of ['styles.css', 'styles.css.d.ts']) copyFileSync(`src/${file}`, `dist/${file}`)
  },
})
