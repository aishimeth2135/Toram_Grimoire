interface MarkTextOptions {
  mark?: string
  underline?: string
}

/**
 * Mark the text by html code.
 */
export function markText(
  str: string,
  { mark = 'text-primary-highlight', underline = 'text-primary-highlight' }: MarkTextOptions = {}
): string {
  return str
    .replace(/\(\(!((?:(?!\(\().)+)\)\)/g, (_match, p1) => `<span class="${mark}">${p1}</span>`)
    .replace(
      /\(\(_((?:(?!\(\().)+)\)\)/g,
      (_match, p1) => `<span class="cy--text-underline ${underline}">${p1}</span>`
    )
}
