/** Rule scopes are snake_case (`jsx_a11y`), but the `plugins` config field expects kebab-case (`jsx-a11y`). */
export function toPluginName(scope: string): string {
  return scope.replaceAll('_', '-')
}
