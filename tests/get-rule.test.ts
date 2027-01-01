import { mkdtempDisposable, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { x } from 'tinyexec'
import { expect, it } from 'vite-plus/test'

import { getOxlintPlugins, getRule, getRules } from '../src/index.ts'

it('resolves each short rule name to the plugin Oxlint selects', async () => {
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

  // --print-config omits the ESLint prefix and prints plugin names like jsx_a11y.
  const names = Object.keys(printed.rules)
  expect(names).toHaveLength(Object.keys(config.rules).length)
  for (const name of names) {
    const [scope, value] = name.includes('/') ? name.split('/') : ['eslint', name]
    expect(await getRule(value, options)).toMatchObject({ scope, value })
  }
})

it('finds every rule by its plugin-prefixed name, even when its short name belongs to another plugin', async () => {
  await using dir = await mkdtempDisposable(join(tmpdir(), 'get-oxlint-rules-'))
  const options = { cacheDir: dir.path }

  for (const rule of await getRules(options)) {
    const { scope, value } = rule
    expect(await getRule(`${scope}/${value}`, options)).toEqual(rule)
    expect(await getRule(`${scope.replaceAll('_', '-')}/${value}`, options)).toEqual(rule)
  }
})

it('returns undefined for an unknown rule', async () => {
  await using dir = await mkdtempDisposable(join(tmpdir(), 'get-oxlint-rules-'))

  expect(await getRule('not-a-rule', { cacheDir: dir.path })).toBeUndefined()
})
