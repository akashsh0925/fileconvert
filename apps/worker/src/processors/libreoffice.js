import { execFile } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import { promises as fs } from 'fs'

const execFileAsync = promisify(execFile)

// LibreOffice format filter map for output formats
const FORMAT_FILTER = {
  pdf:  'pdf',
  docx: 'docx',
  doc:  'doc',
  odt:  'odt',
  xlsx: 'xlsx',
  xls:  'xls',
  ods:  'ods',
  pptx: 'pptx',
  ppt:  'ppt',
  odp:  'odp',
  txt:  'txt',
  html: 'html',
  rtf:  'rtf',
  csv:  'csv'
}

export async function processLibreOffice(inputPath, outputPath, inputFormat, outputFormat) {
  const outputDir = path.dirname(outputPath)
  const filter = FORMAT_FILTER[outputFormat]
  if (!filter) throw new Error(`Unsupported output format for LibreOffice: ${outputFormat}`)

  // LibreOffice converts to the output dir and names the file automatically
  await execFileAsync('libreoffice', [
    '--headless',
    '--convert-to', filter,
    '--outdir', outputDir,
    inputPath
  ], { timeout: 3 * 60 * 1000 })

  // LibreOffice names the output based on input filename with new extension
  const inputBase = path.basename(inputPath, path.extname(inputPath))
  const libreOutputPath = path.join(outputDir, `${inputBase}.${outputFormat}`)

  // Rename to expected outputPath if different
  if (libreOutputPath !== outputPath) {
    await fs.rename(libreOutputPath, outputPath)
  }
}
