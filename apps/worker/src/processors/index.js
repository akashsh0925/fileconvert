import { processFFmpeg }      from './ffmpeg.js'
import { processLibreOffice } from './libreoffice.js'
import { processSharp }       from './sharp.js'
import { compressPDF, mergePDFs } from './ghostscript.js'
import { captureUrl }         from './puppeteer.js'
import { createZip, createTarGz, extractZip } from './archive.js'
import path from 'path'

export async function dispatch(job) {
  const { processor, operation, inputPath, outputPath, inputFormat, outputFormat, sourceUrl, inputPaths } = job

  switch (processor) {
    case 'ffmpeg':
      return processFFmpeg(inputPath, outputPath, inputFormat, outputFormat)

    case 'libreoffice':
      return processLibreOffice(inputPath, outputPath, inputFormat, outputFormat)

    case 'sharp':
      return processSharp(inputPath, outputPath, inputFormat, outputFormat)

    case 'ghostscript':
      if (operation === 'merge') return mergePDFs(inputPaths, outputPath)
      if (operation === 'compress') return compressPDF(inputPath, outputPath)
      throw new Error(`Unknown ghostscript operation: ${operation}`)

    case 'puppeteer':
      return captureUrl(sourceUrl, outputPath, outputFormat)

    case 'archive':
      if (outputFormat === 'zip')    return createZip([inputPath], outputPath)
      if (outputFormat === 'tar.gz') return createTarGz([inputPath], outputPath)
      throw new Error(`Unsupported archive output: ${outputFormat}`)

    default:
      throw new Error(`Unknown processor: ${processor}`)
  }
}
