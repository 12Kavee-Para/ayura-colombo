// Allow the same check command from the repository and the standalone ZIP.
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../AYURA/',import.meta.url)))
await import('../AYURA/src/check.mjs')
