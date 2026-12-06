// Keep this allowlist aligned with the character stat evaluator and the Cloud admin API.
const readableNames = new Set(['true', 'false', 'null'])
const callableNames = new Set([
  'getSkillLevel',
  'reduceValue',
  'stat',
  'excludeActive',
  'resultValue',
  'Math.abs',
  'Math.ceil',
  'Math.floor',
  'Math.max',
  'Math.min',
  'Math.pow',
  'Math.round',
  'Math.sign',
  'Math.sqrt',
  'Math.trunc',
])
const identifier = /^(?:[$@#][A-Za-z0-9_]+|[A-Za-z_][A-Za-z0-9_]*)(?:\.[A-Za-z_][A-Za-z0-9_]*)*/
const operand = /^(?:\d+(?:\.\d+)?|\.\d+|"[A-Za-z0-9_ -]*"|'[A-Za-z0-9_ -]*')/
const operator = /^(?:===?|!==?|<=?|>=?|&&|\|\||[+*/%^(),-])/

export function validCharacterStatExpression(expression: string) {
  let remaining = expression.trim()
  let depth = 0
  while (remaining) {
    const name = identifier.exec(remaining)?.[0]
    const token = name ?? operand.exec(remaining)?.[0] ?? operator.exec(remaining)?.[0]
    if (!token) {
      return false
    }
    remaining = remaining.slice(token.length).trimStart()
    if (name) {
      if (
        name.split('.').some(part => Object.hasOwn(Object.prototype, part) || part === 'prototype')
      ) {
        return false
      }
      if (remaining.startsWith('(')) {
        if (!callableNames.has(name)) {
          return false
        }
      } else if (!/^[$@#]/.test(name) && !readableNames.has(name)) {
        return false
      }
    } else if (token === '(') {
      depth += 1
    } else if (token === ')') {
      depth -= 1
      if (depth < 0) {
        return false
      }
    }
  }
  return depth === 0
}
