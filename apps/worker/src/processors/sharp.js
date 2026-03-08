import sharp from 'sharp'

const FORMAT_OPTIONS = {
  jpg:  { quality: 85 },
  jpeg: { quality: 85 },
  png:  { compressionLevel: 8 },
  webp: { quality: 82 },
  avif: { quality: 60 },
  gif:  {},
  tiff: {},
  bmp:  {}
}

export async function processSharp(inputPath, outputPath, inputFormat, outputFormat) {
  const fmt = outputFormat === 'jpg' ? 'jpeg' : outputFormat
  const options = FORMAT_OPTIONS[outputFormat] || {}

  let img = sharp(inputPath)

  // SVG input needs density hint for good quality
  if (inputFormat === 'svg') {
    img = sharp(inputPath, { density: 144 })
  }

  await img.toFormat(fmt, options).toFile(outputPath)
}
