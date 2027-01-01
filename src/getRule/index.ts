import { getRules } from '../getRules/index.ts'
import type { GetRulesOptions, OxlintRule } from '../getRules/index.ts'
import { toPluginName } from '../shared/plugin.ts'

/** Finds a built-in rule by its short name (`no-debugger`) or plugin-prefixed name (`eslint/no-debugger`). */
export async function getRule(
  name: string,
  options?: GetRulesOptions
): Promise<OxlintRule | undefined> {
  const rules = await getRules(options)
  // When plugins share a short name, Oxlint resolves it to the first match in --rules.
  return rules.find(rule => getSpellings(rule).includes(name))
}

function getSpellings({ scope, value }: OxlintRule): string[] {
  return [value, `${scope}/${value}`, `${toPluginName(scope)}/${value}`]
}
