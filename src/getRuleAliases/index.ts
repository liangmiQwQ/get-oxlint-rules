import { getRules } from '../getRules/index.ts'
import type { GetRulesOptions } from '../getRules/index.ts'

/** Maps short built-in rule names to their plugin-prefixed names and back. */
export async function getRuleAliases(
  options?: GetRulesOptions
): Promise<ReadonlyMap<string, string>> {
  const rules = await getRules(options)
  const aliases = new Map<string, string>()

  for (const { scope, value } of rules) {
    // When plugins share a rule name, Oxlint resolves it to the first match in --rules.
    if (aliases.has(value)) {
      continue
    }

    const name = `${scope.replaceAll('_', '-')}/${value}`
    aliases.set(value, name)
    aliases.set(name, value)
  }

  return aliases
}
