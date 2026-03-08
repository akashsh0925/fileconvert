import { Queue } from 'bullmq'
import { Redis } from 'ioredis'
import { config } from './config.js'

const connection = new Redis(config.redis.url, { maxRetriesPerRequest: null })

export const conversionQueue = new Queue('conversions', { connection })

export async function enqueueJob(jobData) {
  return conversionQueue.add('convert', jobData, {
    attempts: 2,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: { age: 3600 },
    removeOnFail:     { age: 86400 }
  })
}

export { connection as redisConnection }
