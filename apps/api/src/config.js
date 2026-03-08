export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_change_in_production',
    expiresIn: '7d'
  },

  db: {
    connectionString: process.env.DATABASE_URL
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  r2: {
    accountId:       process.env.R2_ACCOUNT_ID,
    accessKeyId:     process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucket:          process.env.R2_BUCKET_NAME,
    endpoint:        process.env.R2_ENDPOINT
  },

  limits: {
    maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || '100'),
    guestDailyLimit: parseInt(process.env.GUEST_DAILY_LIMIT || '5'),
    userDailyLimit:  parseInt(process.env.USER_DAILY_LIMIT  || '25')
  }
}
