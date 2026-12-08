import { readdir, readFile, writeFile } from 'node:fs/promises'
import obfuscator from 'javascript-obfuscator'

const { obfuscate } = obfuscator

const dir = new URL('../dist/assets/', import.meta.url)

const files = (await readdir(dir)).filter((name) => name.endsWith('.js'))

for (const name of files) {
  const path = new URL(name, dir)
  const code = await readFile(path, 'utf8')
  const result = obfuscate(code, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    debugProtection: false,
    disableConsoleOutput: true,
    identifierNamesGenerator: 'hexadecimal',
    numbersToExpressions: true,
    renameGlobals: false,
    selfDefending: false,
    simplify: true,
    splitStrings: false,
    stringArray: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayThreshold: 0.7,
    unicodeEscapeSequence: false,
  })
  await writeFile(path, result.getObfuscatedCode())
  console.log(`obfuscated ${name}`)
}
