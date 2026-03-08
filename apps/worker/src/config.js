export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  db: {
    connectionString: process.env.DATABASE_URL
  },

  r2: {
    accountId:       process.env.R2_ACCOUNT_ID,
    accessKeyId:     process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucket:          process.env.R2_BUCKET_NAME,
    endpoint:        process.env.R2_ENDPOINT
  },

  tmpDir: process.env.TMP_DIR || '/tmp/conversions'
}
