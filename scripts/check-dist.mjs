// Guards the built entry: the peers (react, react-dom) must be imported, never bundled, or a consumer ends up with a
// second copy of React ("Calling `require` for react` in its tests, broken hooks at run time).
import { readFileSync } from 'node:fs'

const js = readFileSync(new URL('../dist/index.js', import.meta.url), 'utf8')
const peers = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).peerDependencies
const problems = []

for (const peer of Object.keys(peers)) {
  if (!js.includes(`from "${peer}"`)) problems.push(`dist/index.js does not import "${peer}"`)
}
for (const marker of [
  'react-dom.development',
  'react-dom.production',
  'react.development',
  'react.production',
  'ReactCurrentDispatcher',
]) {
  if (js.includes(marker)) problems.push(`dist/index.js contains a bundled copy of React (${marker})`)
}
if (js.includes('require(')) problems.push('dist/index.js calls require(): a CommonJS dependency was bundled')

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('dist ok: react and react-dom are imported, not bundled')
