import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../db.js'
import { config } from '../config.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/register', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' })

  try {
    const hash = await bcrypt.hash(password, 10)
    const { rows } = await query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2)
       RETURNING id, email, plan, conversions_today, created_at`,
      [email.toLowerCase().trim(), hash]
    )
    const user = rows[0]
    const token = jwt.sign({ id: user.id, email: user.email, plan: user.plan }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn
    })
    res.status(201).json({ token, user: { id: user.id, email: user.email, plan: user.plan } })
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already registered' })
    throw err
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const { rows } = await query(
    `SELECT id, email, password_hash, plan, conversions_today FROM users WHERE email = $1`,
    [email.toLowerCase().trim()]
  )
  if (!rows.length) return res.status(401).json({ error: 'Invalid email or password' })

  const user = rows[0]
  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' })

  const token = jwt.sign({ id: user.id, email: user.email, plan: user.plan }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  })
  res.json({ token, user: { id: user.id, email: user.email, plan: user.plan, conversions_today: user.conversions_today } })
})

router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT id, email, plan, conversions_today, last_reset, created_at FROM users WHERE id = $1`,
    [req.user.id]
  )
  if (!rows.length) return res.status(404).json({ error: 'User not found' })
  res.json(rows[0])
})

export default router
