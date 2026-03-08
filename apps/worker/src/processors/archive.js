import archiver from 'archiver'
import unzipper from 'unzipper'
import { createWriteStream, createReadStream } from 'fs'
import { promises as fs } from 'fs'
import path from 'path'

export async function extractZip(inputPath, outputDir) {
  await createReadStream(inputPath)
    .pipe(unzipper.Extract({ path: outputDir }))
    .promise()
}

export async function createZip(inputPaths, outputPath) {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath)
    const archive = archiver('zip', { zlib: { level: 6 } })

    output.on('close', resolve)
    archive.on('error', reject)

    archive.pipe(output)
    for (const p of inputPaths) {
      archive.file(p, { name: path.basename(p) })
    }
    archive.finalize()
  })
}

export async function createTarGz(inputPaths, outputPath) {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath)
    const archive = archiver('tar', { gzip: true, gzipOptions: { level: 6 } })

    output.on('close', resolve)
    archive.on('error', reject)

    archive.pipe(output)
    for (const p of inputPaths) {
      archive.file(p, { name: path.basename(p) })
    }
    archive.finalize()
  })
}
