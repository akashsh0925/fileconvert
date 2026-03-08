import { Router } from 'express'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'
import { query } from '../db.js'
import { uploadFile } from '../r2.js'
import { enqueueJob } from '../queue.js'
import { optionalAuth } from '../middleware/auth.js'
import { checkConversionLimit, incrementUserCount } from '../middleware/rateLimit.js'
import { getProcessor } from '@cloudconvert/shared'
import { config } from '../config.js'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.limits.maxFileSizeMB * 1024 * 1024 }
})

// POST /api/convert  — upload file and create conversion job
router.post('/', optionalAuth, checkConversionLimit, upload.single('file'), async (req, res) => {
  try {
    const { outputFormat, operation } = req.body
    const file = req.file

    if (!file) return res.status(400).json({ error: 'No file uploaded' })
    if (!outputFormat) return res.status(400).json({ error: 'outputFormat is required' })

    const ext = path.extname(file.originalname).slice(1).toLowerCase()
    const inputFormat = ext

    // Validate conversion is supported
    const processorInfo = getProcessor(inputFormat, outputFormat)
    if (!processorInfo) {
      return res.status(400).json({
        error: `Conversion from ${inputFormat} to ${outputFormat} is not supported`
      })
    }

    const jobId = uuidv4()
    const inputKey = `inputs/${jobId}.${inputFormat}`

    // Upload to R2
    await uploadFile(inputKey, file.buffer, file.mimetype)

    // Create job in DB
    await query(
      `INSERT INTO jobs (id, user_id, guest_ip, input_format, output_format, operation, input_key, original_name, file_size)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        jobId,
        req.user?.id || null,
        req.guestIp || null,
        inputFormat,
        outputFormat,
        processorInfo.operation || 'convert',
        inputKey,
        file.originalname,
        file.size
      ]
    )

    // Increment user counter
    if (req.user) await incrementUserCount(req.user.id)

    // Push to queue
    await enqueueJob({ jobId, inputKey, inputFormat, outputFormat, processor: processorInfo.processor, operation: processorInfo.operation || 'convert' })

    res.status(202).json({ jobId, status: 'pending' })
  } catch (err) {
    console.error('Convert error:', err)
    res.status(500).json({ error: 'Failed to create conversion job' })
  }
})

// POST /api/convert/url — capture URL (screenshot / PDF)
router.post('/url', optionalAuth, checkConversionLimit, async (req, res) => {
  try {
    const { url, outputFormat } = req.body
    if (!url) return res.status(400).json({ error: 'url is required' })
    if (!['pdf', 'png', 'jpg'].includes(outputFormat)) {
      return res.status(400).json({ error: 'outputFormat must be pdf, png, or jpg' })
    }

    // Basic URL validation
    try { new URL(url) } catch { return res.status(400).json({ error: 'Invalid URL' }) }

    const jobId = uuidv4()

    await query(
      `INSERT INTO jobs (id, user_id, guest_ip, input_format, output_format, operation, original_name, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        jobId,
        req.user?.id || null,
        req.guestIp || null,
        'url',
        outputFormat,
        'capture',
        url,
        JSON.stringify({ sourceUrl: url })
      ]
    )

    if (req.user) await incrementUserCount(req.user.id)

    await enqueueJob({ jobId, inputFormat: 'url', outputFormat, processor: 'puppeteer', operation: 'capture', sourceUrl: url })

    res.status(202).json({ jobId, status: 'pending' })
  } catch (err) {
    console.error('URL capture error:', err)
    res.status(500).json({ error: 'Failed to create capture job' })
  }
})

// POST /api/convert/merge-pdf
router.post('/merge-pdf', optionalAuth, checkConversionLimit, upload.array('files', 20), async (req, res) => {
  try {
    const files = req.files
    if (!files || files.length < 2) return res.status(400).json({ error: 'At least 2 PDF files required' })

    const jobId = uuidv4()
    const inputKeys = []

    for (let i = 0; i < files.length; i++) {
      const key = `inputs/${jobId}_${i}.pdf`
      await uploadFile(key, files[i].buffer, 'application/pdf')
      inputKeys.push(key)
    }

    await query(
      `INSERT INTO jobs (id, user_id, guest_ip, input_format, output_format, operation, original_name, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        jobId,
        req.user?.id || null,
        req.guestIp || null,
        'pdf',
        'pdf',
        'merge',
        'merged.pdf',
        JSON.stringify({ inputKeys })
      ]
    )

    if (req.user) await incrementUserCount(req.user.id)

    await enqueueJob({ jobId, inputFormat: 'pdf', outputFormat: 'pdf', processor: 'ghostscript', operation: 'merge', inputKeys })

    res.status(202).json({ jobId, status: 'pending' })
  } catch (err) {
    console.error('Merge PDF error:', err)
    res.status(500).json({ error: 'Failed to create merge job' })
  }
})

export default router
