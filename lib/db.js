// lib/db.js
import { Pool } from 'pg'

/**
 * Creates a short-lived pg Pool from a Connection model record.
 * Always call pool.end() after you're done to avoid connection leaks.
 *
 * @param {object} connection - Prisma Connection row
 * @returns {Pool}
 */
export function createPool(connection) {
  return new Pool({
    host: connection.host,
    port: connection.port,
    database: connection.database,
    user: connection.username,
    password: connection.password,
    ssl: connection.ssl ? { rejectUnauthorized: false } : false,
    // Short timeout — we never want an API route to hang
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
    max: 3,
  })
}

/**
 * Runs a quick SELECT 1 to verify a connection is alive.
 * Returns { ok: true } or { ok: false, error: string }
 */
export async function testConnection(connection) {
  const pool = createPool(connection)
  try {
    await pool.query('SELECT 1')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err.message }
  } finally {
    await pool.end()
  }
}

/**
 * Introspects a PostgreSQL database and returns a structured schema object.
 * Each table has its columns with type + description stub for the data dictionary.
 *
 * @param {object} connection - Prisma Connection row
 * @returns {Promise<{ tables: Array, introspectedAt: string }>}
 */
export async function introspectSchema(connection) {
  const pool = createPool(connection)
  try {
    // Pull all columns from all user tables (excludes pg_catalog, information_schema, etc.)
    const { rows } = await pool.query(`
      SELECT
        t.table_schema,
        t.table_name,
        c.column_name,
        c.data_type,
        c.is_nullable,
        c.column_default,
        tc.constraint_type
      FROM information_schema.tables t
      JOIN information_schema.columns c
        ON t.table_name = c.table_name
        AND t.table_schema = c.table_schema
      LEFT JOIN information_schema.key_column_usage kcu
        ON c.column_name = kcu.column_name
        AND c.table_name = kcu.table_name
        AND c.table_schema = kcu.table_schema
      LEFT JOIN information_schema.table_constraints tc
        ON kcu.constraint_name = tc.constraint_name
        AND kcu.table_schema = tc.table_schema
        AND tc.constraint_type = 'PRIMARY KEY'
      WHERE
        t.table_type = 'BASE TABLE'
        AND t.table_schema NOT IN ('pg_catalog', 'information_schema', 'pg_toast')
      ORDER BY t.table_schema, t.table_name, c.ordinal_position
    `)

    // Group rows into a structured schema tree
    const tableMap = new Map()

    for (const row of rows) {
      const tableKey = `${row.table_schema}.${row.table_name}`

      if (!tableMap.has(tableKey)) {
        tableMap.set(tableKey, {
          schema: row.table_schema,
          name: row.table_name,
          columns: [],
        })
      }

      tableMap.get(tableKey).columns.push({
        name: row.column_name,
        type: row.data_type,
        nullable: row.is_nullable === 'YES',
        primaryKey: row.constraint_type === 'PRIMARY KEY',
        default: row.column_default ?? null,
        description: '', // data-dictionary stub — user can fill this in later
      })
    }

    return {
      tables: Array.from(tableMap.values()),
      introspectedAt: new Date().toISOString(),
    }
  } finally {
    await pool.end()
  }
}