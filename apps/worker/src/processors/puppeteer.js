import puppeteer from 'puppeteer'

export async function captureUrl(url, outputPath, outputFormat) {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu'
    ]
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 800 })
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })

    if (outputFormat === 'pdf') {
      await page.pdf({
        path: outputPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' }
      })
    } else {
      await page.screenshot({
        path: outputPath,
        type: outputFormat === 'jpg' ? 'jpeg' : 'png',
        fullPage: true,
        quality: outputFormat === 'jpg' ? 85 : undefined
      })
    }
  } finally {
    await browser.close()
  }
}
