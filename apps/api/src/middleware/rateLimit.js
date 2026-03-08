import { query } from '../db.js'
import { config } from '../config.js'

// Check and increment conversion count for guests (by IP) or users
export async function checkConversionLimit(req, res, next) {
  try {
    if (req.user) {
      // Authenticated user
      const { rows } = await query(
        `SELECT conversions_today, last_reset, plan FROM users WHERE id = $1`,
        [req.user.id]
      )
      if (!rows.length) return res.status(401).json({ error: 'User not found' })

      const user = rows[0]
      const today = new Date().toISOString().split('T')[0]
      const lastReset = user.last_reset instanceof Date
        ? user.last_reset.toISOString().split('T')[0]
        : user.last_reset

      // Reset counter if new day
      if (lastReset < today) {
        await query(
          `UPDATE users SET conversions_today = 0, last_reset = CURRENT_DATE WHERE id = $1`,
          [req.user.id]
        )
        user.conversions_today = 0
      }

      const limit = user.plan === 'pro' ? Infinity : config.limits.userDailyLimit
      if (user.conversions_today >= limit) {
        return res.status(429).json({
          error: `Daily limit of ${limit} conversions reached. Upgrade to Pro for unlimited.`
        })
      }
    } else {
      // Guest — rate limit by IP
      const ip = req.ip || req.socket.remoteAddress
      const today = new Date().toISOString().split('T')[0]

      const { rows } = await query(
        `INSERT INTO ip_usage (ip, usage_date, count)
         VALUES ($1, $2, 1)
         ON CONFLICT (ip, usage_date) DO UPDATE SET count = ip_usage.count + 1
         RETURNING count`,
        [ip, today]
      )

      if (rows[0].count > config.limits.guestDailyLimit) {
        // Decrement since we already incremented
        await query(
          `UPDATE ip_usage SET count = count - 1 WHERE ip = $1 AND usage_date = $2`,
          [ip, today]
        )
        return res.status(429).json({
          error: `Guest limit of ${config.limits.guestDailyLimit} conversions/day reached. Sign up for free to get ${config.limits.userDailyLimit}/day.`
        })
      }

      req.guestIp = ip
    }

    next()
  } catch (err) {
    next(err)
  }
}

export async function incrementUserCount(userId) {
  await query(
    `UPDATE users SET conversions_today = conversions_today + 1 WHERE id = $1`,
    [userId]
  )
}
