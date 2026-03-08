import pg from 'pg'
import { config } from './config.js'

const { Pool } = pg

export const pool = new Pool({
  connectionString: config.db.connectionString,
  ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false
})

export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email       TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      plan        TEXT NOT NULL DEFAULT 'free',
      conversions_today INT NOT NULL DEFAULT 0,
      last_reset  DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
      guest_ip      TEXT,
      status        TEXT NOT NULL DEFAULT 'pending',
      input_format  TEXT NOT NULL,
      output_format TEXT NOT NULL,
      operation     TEXT NOT NULL DEFAULT 'convert',
      input_key     TEXT,
      output_key    TEXT,
      original_name TEXT,
      file_size     BIGINT,
      error         TEXT,
      metadata      JSONB DEFAULT '{}',
      expires_at    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ip_usage (
      ip          TEXT NOT NULL,
      usage_date  DATE NOT NULL DEFAULT CURRENT_DATE,
      count       INT NOT NULL DEFAULT 0,
      PRIMARY KEY (ip, usage_date)
    );

    CREATE INDEX IF NOT EXISTS jobs_user_id_idx ON jobs(user_id);
    CREATE INDEX IF NOT EXISTS jobs_status_idx  ON jobs(status);
    CREATE INDEX IF NOT EXISTS jobs_expires_at_idx ON jobs(expires_at);
  `)
  console.log('Database initialized')
}

export async function query(text, params) {
  return pool.query(text, params)
}
