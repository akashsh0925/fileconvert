// All supported conversion formats grouped by category
// processor: which worker processor handles this conversion

export const FORMATS = {
  document: {
    label: 'Documents',
    icon: 'file-text',
    conversions: [
      { from: 'docx', to: ['pdf', 'odt', 'txt', 'html'], processor: 'libreoffice' },
      { from: 'doc',  to: ['pdf', 'docx', 'odt', 'txt'], processor: 'libreoffice' },
      { from: 'odt',  to: ['pdf', 'docx', 'txt'],        processor: 'libreoffice' },
      { from: 'xlsx', to: ['pdf', 'csv', 'ods'],          processor: 'libreoffice' },
      { from: 'xls',  to: ['pdf', 'xlsx', 'csv', 'ods'], processor: 'libreoffice' },
      { from: 'ods',  to: ['pdf', 'xlsx', 'csv'],         processor: 'libreoffice' },
      { from: 'pptx', to: ['pdf', 'odp'],                 processor: 'libreoffice' },
      { from: 'ppt',  to: ['pdf', 'pptx', 'odp'],        processor: 'libreoffice' },
      { from: 'odp',  to: ['pdf', 'pptx'],                processor: 'libreoffice' },
      { from: 'pdf',  to: ['docx', 'txt', 'html'],        processor: 'libreoffice' },
      { from: 'txt',  to: ['pdf', 'docx'],                processor: 'libreoffice' },
      { from: 'html', to: ['pdf', 'docx', 'txt'],         processor: 'libreoffice' },
      { from: 'rtf',  to: ['pdf', 'docx', 'txt'],         processor: 'libreoffice' },
    ]
  },

  image: {
    label: 'Images',
    icon: 'image',
    conversions: [
      { from: 'jpg',  to: ['png', 'webp', 'gif', 'bmp', 'tiff', 'avif'], processor: 'sharp' },
      { from: 'jpeg', to: ['png', 'webp', 'gif', 'bmp', 'tiff', 'avif'], processor: 'sharp' },
      { from: 'png',  to: ['jpg', 'webp', 'gif', 'bmp', 'tiff', 'avif'], processor: 'sharp' },
      { from: 'webp', to: ['jpg', 'png', 'gif', 'bmp'],                  processor: 'sharp' },
      { from: 'gif',  to: ['jpg', 'png', 'webp', 'mp4'],                 processor: 'sharp' },
      { from: 'bmp',  to: ['jpg', 'png', 'webp'],                        processor: 'sharp' },
      { from: 'tiff', to: ['jpg', 'png', 'webp'],                        processor: 'sharp' },
      { from: 'svg',  to: ['png', 'jpg', 'webp'],                        processor: 'sharp' },
      { from: 'avif', to: ['jpg', 'png', 'webp'],                        processor: 'sharp' },
      { from: 'heic', to: ['jpg', 'png', 'webp'],                        processor: 'sharp' },
    ]
  },

  audio: {
    label: 'Audio',
    icon: 'music',
    conversions: [
      { from: 'mp3',  to: ['wav', 'flac', 'aac', 'm4a', 'ogg', 'wma'],  processor: 'ffmpeg' },
      { from: 'wav',  to: ['mp3', 'flac', 'aac', 'm4a', 'ogg'],         processor: 'ffmpeg' },
      { from: 'flac', to: ['mp3', 'wav', 'aac', 'm4a', 'ogg'],          processor: 'ffmpeg' },
      { from: 'aac',  to: ['mp3', 'wav', 'flac', 'm4a', 'ogg'],         processor: 'ffmpeg' },
      { from: 'm4a',  to: ['mp3', 'wav', 'flac', 'aac', 'ogg'],         processor: 'ffmpeg' },
      { from: 'ogg',  to: ['mp3', 'wav', 'flac', 'aac'],                processor: 'ffmpeg' },
      { from: 'wma',  to: ['mp3', 'wav', 'flac', 'aac'],                processor: 'ffmpeg' },
      { from: 'aif',  to: ['mp3', 'wav', 'flac'],                        processor: 'ffmpeg' },
      { from: 'aiff', to: ['mp3', 'wav', 'flac'],                        processor: 'ffmpeg' },
    ]
  },

  video: {
    label: 'Video',
    icon: 'film',
    conversions: [
      { from: 'mp4',  to: ['mov', 'avi', 'webm', 'mkv', 'gif', 'mp3'],  processor: 'ffmpeg' },
      { from: 'mov',  to: ['mp4', 'avi', 'webm', 'mkv', 'gif'],         processor: 'ffmpeg' },
      { from: 'avi',  to: ['mp4', 'mov', 'webm', 'mkv'],                processor: 'ffmpeg' },
      { from: 'webm', to: ['mp4', 'mov', 'avi', 'gif'],                 processor: 'ffmpeg' },
      { from: 'mkv',  to: ['mp4', 'mov', 'avi', 'webm'],                processor: 'ffmpeg' },
      { from: 'flv',  to: ['mp4', 'mov', 'avi', 'webm'],                processor: 'ffmpeg' },
      { from: 'wmv',  to: ['mp4', 'mov', 'avi', 'webm'],                processor: 'ffmpeg' },
      { from: 'm4v',  to: ['mp4', 'mov', 'avi'],                        processor: 'ffmpeg' },
    ]
  },

  archive: {
    label: 'Archives',
    icon: 'archive',
    conversions: [
      { from: 'zip', to: ['tar', 'tar.gz', '7z'],  processor: 'archive' },
      { from: 'tar', to: ['zip', 'tar.gz', '7z'],  processor: 'archive' },
      { from: 'tar.gz', to: ['zip', 'tar', '7z'],  processor: 'archive' },
      { from: '7z',  to: ['zip', 'tar', 'tar.gz'], processor: 'archive' },
      { from: 'rar', to: ['zip', 'tar', '7z'],     processor: 'archive' },
    ]
  },

  pdf: {
    label: 'PDF Tools',
    icon: 'file',
    conversions: [
      { from: 'pdf', to: ['compressed-pdf'], processor: 'ghostscript', operation: 'compress' },
    ],
    tools: [
      { id: 'merge-pdf',    label: 'Merge PDF',    processor: 'ghostscript', operation: 'merge' },
      { id: 'compress-pdf', label: 'Compress PDF', processor: 'ghostscript', operation: 'compress' },
    ]
  },

  capture: {
    label: 'Web Capture',
    icon: 'monitor',
    tools: [
      { id: 'url-to-pdf',        label: 'Website to PDF',        processor: 'puppeteer', operation: 'pdf' },
      { id: 'url-to-png',        label: 'Website Screenshot PNG', processor: 'puppeteer', operation: 'png' },
      { id: 'url-to-jpg',        label: 'Website Screenshot JPG', processor: 'puppeteer', operation: 'jpg' },
    ]
  }
}

// Build a flat lookup: { 'mp3->wav': { processor, from, to }, ... }
export const CONVERSION_MAP = {}
for (const category of Object.values(FORMATS)) {
  for (const conv of (category.conversions || [])) {
    for (const to of conv.to) {
      CONVERSION_MAP[`${conv.from}->${to}`] = {
        processor: conv.processor,
        from: conv.from,
        to,
        operation: conv.operation || 'convert'
      }
    }
  }
}

export function getProcessor(from, to) {
  return CONVERSION_MAP[`${from}->${to}`] || null
}

export function getSupportedOutputFormats(inputFormat) {
  const ext = inputFormat.toLowerCase().replace('.', '')
  const outputs = []
  for (const category of Object.values(FORMATS)) {
    for (const conv of (category.conversions || [])) {
      if (conv.from === ext) outputs.push(...conv.to)
    }
  }
  return [...new Set(outputs)]
}
