export function lookupTranslationKey(
  keys: Readonly<Record<string, string>>,
  value: string
): string | undefined {
  return Object.hasOwn(keys, value) ? keys[value] : undefined
}
