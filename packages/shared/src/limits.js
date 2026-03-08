export const PLANS = {
  guest: {
    dailyLimit: 5,
    maxFileSizeMB: 50,
    label: 'Guest'
  },
  free: {
    dailyLimit: 25,
    maxFileSizeMB: 100,
    label: 'Free'
  },
  pro: {
    dailyLimit: Infinity,
    maxFileSizeMB: 500,
    label: 'Pro'
  }
}

export const JOB_STATUS = {
  PENDING:    'pending',
  PROCESSING: 'processing',
  COMPLETED:  'completed',
  FAILED:     'failed'
}

export const JOB_TTL_HOURS = 24  // files expire after 24h
