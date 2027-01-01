import { mkdtempDisposable, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { x } from 'tinyexec'
import { expect, it } from 'vite-plus/test'

import { getOxlintPlugins, getRuleAliases, getRules } from '../src/index.ts'

it('maps each short rule name both ways only for the plugin Oxlint selects', async () => {
  await using dir = await mkdtempDisposable(join(tmpdir(), 'get-oxlint-rules-'))
  const options = { cacheDir: dir.path }
  const rules = await getRules(options)
  const config = {
    plugins: await getOxlintPlugins(options),
    categories: { correctness: 'off' },
    rules: Object.fromEntries(rules.map(rule => [rule.value, 'error']))
  }
  await writeFile(join(dir.path, '.oxlintrc.json'), JSON.stringify(config))

  const bin = resolve('node_modules/oxlint/bin/oxlint')
  const { stdout } = await x(process.execPath, [bin, '--print-config', '-c', '.oxlintrc.json'], {
    throwOnError: true,
    nodeOptions: { cwd: dir.path }
  })
  const printed = JSON.parse(stdout) as { rules: Record<string, unknown> }
  const aliases = await getRuleAliases(options)

  // --print-config omits the ESLint prefix and prints plugin names like jsx_a11y.
  const names = Object.keys(printed.rules)
  expect(names).toHaveLength(Object.keys(config.rules).length)
  expect(aliases.size).toBe(names.length * 2)
  for (const name of names) {
    const [plugin, short] = name.includes('/') ? name.split('/') : ['eslint', name]
    const full = `${plugin.replaceAll('_', '-')}/${short}`
    expect(aliases.get(short)).toBe(full)
    expect(aliases.get(full)).toBe(short)
  }
})
