import { promises as fs } from 'fs'
import path from 'path'
import { config } from '../config.js'

export async function ensureTmpDir() {
  await fs.mkdir(config.tmpDir, { recursive: true })
}

export function tmpPath(filename) {
  return path.join(config.tmpDir, filename)
}

export async function cleanup(...paths) {
  for (const p of paths) {
    try { await fs.unlink(p) } catch {}
  }
}
