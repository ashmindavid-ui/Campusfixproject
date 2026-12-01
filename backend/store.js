import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { createSeedDatabase } from './seed.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, 'data')
const dataFile = join(dataDir, 'db.json')

function ensureDb() {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })
  if (!existsSync(dataFile)) {
    const seed = createSeedDatabase()
    writeFileSync(dataFile, JSON.stringify(seed, null, 2), 'utf8')
  }
}

export function loadDb() {
  ensureDb()
  try {
    const raw = readFileSync(dataFile, 'utf8')
    return JSON.parse(raw)
  } catch {
    const seed = createSeedDatabase()
    writeFileSync(dataFile, JSON.stringify(seed, null, 2), 'utf8')
    return seed
  }
}

export function saveDb(db) {
  ensureDb()
  writeFileSync(dataFile, JSON.stringify(db, null, 2), 'utf8')
}
