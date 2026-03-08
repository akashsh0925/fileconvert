import pg from 'pg'
import { config } from './config.js'

const { Pool } = pg

export const pool = new Pool({
  connectionString: config.db.connectionString,
  ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false
})

export async function updateJob(id, fields) {
  const sets = Object.keys(fields).map((k, i) => `${k} = $${i + 2}`).join(', ')
  const values = Object.values(fields)
  await pool.query(
    `UPDATE jobs SET ${sets}, updated_at = NOW() WHERE id = $1`,
    [id, ...values]
  )
}

export async function getJob(id) {
  const { rows } = await pool.query(`SELECT * FROM jobs WHERE id = $1`, [id])
  return rows[0] || null
}
