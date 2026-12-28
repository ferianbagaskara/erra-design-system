import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
export const tokensPath = new URL('tokens.json', root)
export const cssPath = new URL('tokens.css', root)

export async function readTokens() {
  return JSON.parse(await readFile(tokensPath, 'utf8'))
}

function declarations(prefix, values) {
  return Object.entries(values).map(([key, value]) => `  --erra-${prefix}${key}: ${value};`)
}

export function generateCSS(tokens) {
  const common = ['layout', 'navigation', 'control', 'typography']
    .flatMap(group => declarations(group + '-', tokens[group]))
  return [
    '/* Generated from tokens.json (Erra ' + tokens.version + '). Do not edit directly. */',
    ':root {',
    ...common,
    '  --erra-accent: var(--erra-color-ink);',
    '  --erra-accent-ink: var(--erra-color-surface);',
    '}',
    ':root, [data-theme="light"] {',
    '  color-scheme: light;',
    ...declarations('color-', tokens.themes.light),
    '}',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme]) {',
    '    color-scheme: dark;',
    ...declarations('color-', tokens.themes.dark).map(line => '  ' + line),
    '  }',
    '}',
    '[data-theme="dark"] {',
    '  color-scheme: dark;',
    ...declarations('color-', tokens.themes.dark),
    '}',
    ...Object.entries(tokens.brands).flatMap(([brand, colors]) => [
      `[data-brand="${brand}"] {`,
      ...declarations('', colors),
      '}',
    ]),
    '',
  ].join('\n')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await writeFile(cssPath, generateCSS(await readTokens()), 'utf8')
  console.log('Generated tokens.css')
}
