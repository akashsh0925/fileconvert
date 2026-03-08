import { Router } from 'express'
import { query } from '../db.js'
import { getDownloadUrl } from '../r2.js'
import { optionalAuth } from '../middleware/auth.js'

const router = Router()

// Get single job
router.get('/:id', optionalAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT id, status, input_format, output_format, operation,
            original_name, file_size, output_key, error, metadata,
            expires_at, created_at, updated_at
     FROM jobs WHERE id = $1`,
    [req.params.id]
  )
  if (!rows.length) return res.status(404).json({ error: 'Job not found' })

  const job = rows[0]

  // Attach download URL if completed
  if (job.status === 'completed' && job.output_key) {
    job.downloadUrl = await getDownloadUrl(job.output_key)
  }

  res.json(job)
})

// List jobs for authenticated user
router.get('/', optionalAuth, async (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' })

  const { rows } = await query(
    `SELECT id, status, input_format, output_format, operation,
            original_name, file_size, error, expires_at, created_at
     FROM jobs WHERE user_id = $1
     ORDER BY created_at DESC LIMIT 50`,
    [req.user.id]
  )
  res.json(rows)
})

export default router
