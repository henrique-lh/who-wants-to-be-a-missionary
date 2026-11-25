// Copies only the game into dist/, the folder Tauri packages: no docs, tests, tooling or serve.py.
// Tauri's own file list cannot do it, because it drops the folder name of anything inside assets/.
import { cpSync, readdirSync, rmSync } from 'node:fs'

const isGame = (name) => name === 'index.html' || name === 'assets' || (name.endsWith('.js') && !name.endsWith('.test.js'))
rmSync('dist', { recursive: true, force: true })
readdirSync('.').filter(isGame).forEach((name) => cpSync(name, `dist/${name}`, { recursive: true }))
