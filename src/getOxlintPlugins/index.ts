import { getRules } from '../getRules/index.ts'
import type { GetRulesOptions } from '../getRules/index.ts'
import { toPluginName } from '../shared/plugin.ts'

export async function getOxlintPlugins(options?: GetRulesOptions): Promise<string[]> {
  const rules = await getRules(options)
  const plugins = rules.map(rule => toPluginName(rule.scope))
  return [...new Set(plugins)]
}
