import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { config } from './config.js'
import { createWriteStream, promises as fs } from 'fs'
import { pipeline } from 'stream/promises'

export const s3 = new S3Client({
  region: 'auto',
  endpoint: config.r2.endpoint,
  credentials: {
    accessKeyId:     config.r2.accessKeyId,
    secretAccessKey: config.r2.secretAccessKey
  }
})

const BUCKET = config.r2.bucket

export async function downloadFile(key, destPath) {
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
  await pipeline(res.Body, createWriteStream(destPath))
}

export async function uploadFile(key, filePath, contentType = 'application/octet-stream') {
  const body = await fs.readFile(filePath)
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }))
}
