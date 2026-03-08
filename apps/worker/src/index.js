import { Worker } from 'bullmq'
import { Redis } from 'ioredis'
import { promises as fs } from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { config } from './config.js'
import { updateJob, getJob } from './db.js'
import { downloadFile, uploadFile } from './r2.js'
import { dispatch } from './processors/index.js'
import { tmpPath, cleanup, ensureTmpDir } from './utils/tempFile.js'

const connection = new Redis(config.redis.url, { maxRetriesPerRequest: null })
const publisher  = new Redis(config.redis.url, { maxRetriesPerRequest: null })

async function publishUpdate(jobId, data) {
  await publisher.publish('job-updates', JSON.stringify({ jobId, ...data }))
}

const MIME_TYPES = {
  pdf:  'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  mp3:  'audio/mpeg',
  mp4:  'video/mp4',
  png:  'image/png',
  jpg:  'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif:  'image/gif',
  zip:  'application/zip',
  txt:  'text/plain',
}

function getMime(ext) {
  return MIME_TYPES[ext] || 'application/octet-stream'
}

const worker = new Worker('conversions', async (bullJob) => {
  await ensureTmpDir()

  const { jobId, inputKey, inputFormat, outputFormat, processor, operation, sourceUrl, inputKeys } = bullJob.data

  const jobRecord = await getJob(jobId)
  if (!jobRecord) throw new Error(`Job ${jobId} not found in DB`)

  await updateJob(jobId, { status: 'processing' })
  await publishUpdate(jobId, { status: 'processing' })

  const sessionId  = uuidv4()
  const inputPath  = tmpPath(`${sessionId}_input.${inputFormat}`)
  const outputPath = tmpPath(`${sessionId}_output.${outputFormat}`)
  const extraPaths = []

  try {
    // Download input file(s)
    if (processor !== 'puppeteer') {
      if (inputKeys && inputKeys.length) {
        // Merge PDF: multiple inputs
        for (let i = 0; i < inputKeys.length; i++) {
          const p = tmpPath(`${sessionId}_input_${i}.pdf`)
          await downloadFile(inputKeys[i], p)
          extraPaths.push(p)
        }
      } else {
        await downloadFile(inputKey, inputPath)
      }
    }

    // Run conversion
    await dispatch({
      processor,
      operation,
      inputPath,
      outputPath,
      inputFormat,
      outputFormat,
      sourceUrl,
      inputPaths: extraPaths.length ? extraPaths : undefined
    })

    // Upload result to R2
    const outputKey = `outputs/${jobId}.${outputFormat}`
    await uploadFile(outputKey, outputPath, getMime(outputFormat))

    // Update job as completed
    await updateJob(jobId, { status: 'completed', output_key: outputKey })
    await publishUpdate(jobId, { status: 'completed', outputKey })

  } catch (err) {
    console.error(`Job ${jobId} failed:`, err.message)
    await updateJob(jobId, { status: 'failed', error: err.message })
    await publishUpdate(jobId, { status: 'failed', error: err.message })
    throw err
  } finally {
    await cleanup(inputPath, outputPath, ...extraPaths)
  }
}, {
  connection,
  concurrency: 3,
  limiter: { max: 10, duration: 60000 }
})

worker.on('completed', (job) => console.log(`Job ${job.data.jobId} completed`))
worker.on('failed',    (job, err) => console.error(`Job ${job?.data?.jobId} failed: ${err.message}`))

console.log('Worker started, waiting for jobs...')
