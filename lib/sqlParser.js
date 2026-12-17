// lib/sqlParser.js

/**
 * Intercepts generated SQL and enforces a LIMIT clause to prevent
 * server memory crashes from massive unbounded SELECT queries.
 */
const LIMIT_CAP = 100

export function enforceSafeLimit(sql) {
  if (!sql || typeof sql !== 'string') return sql

  const trimmed = sql.trim()

  // Only apply to read queries (SELECT, or WITH ... SELECT)
  if (!/^(SELECT|WITH)\s/i.test(trimmed)) return trimmed

  // Check if a LIMIT clause already exists anywhere in the statement
  // This regex is intentionally broad — it covers LIMIT inside subqueries too,
  // but that's fine: we only want to add one if there's none at all.
  const hasLimit = /\bLIMIT\s+\d+/i.test(trimmed)
  if (hasLimit) return trimmed

  // Strip trailing semicolon, append LIMIT, then restore semicolon
  const withoutSemicolon = trimmed.replace(/;+\s*$/, '')
  return `${withoutSemicolon}\nLIMIT ${LIMIT_CAP};`
}

/**
 * Strips inline comments (--) and block comments (/* *\/) from SQL.
 * Useful before passing user-edited SQL back to the DB.
 */
export function stripComments(sql) {
  return sql
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
}

/**
 * Rejects anything that is not a single read query.
 *
 * Allows exactly one statement, and it must start with SELECT or WITH.
 * This gives the user a clear message early. The real protection is the
 * READ ONLY transaction in the execute route: PostgreSQL itself refuses
 * any write, even one hidden inside a WITH query.
 *
 * Known limit: a semicolon inside a string literal (WHERE name = 'a;b')
 * is also rejected. That is the safe side of the trade-off.
 */
export function assertReadOnlySelect(sql) {
  if (!sql || typeof sql !== 'string') throw new Error('Query is empty.')

  // Remove the trailing semicolon(s), so "SELECT 1;" still counts as one statement
  const body = sql.trim().replace(/;+\s*$/, '')

  if (!body) throw new Error('Query is empty.')
  if (body.includes(';')) throw new Error('Only one statement is allowed.')
  if (!/^(SELECT|WITH)\s/i.test(body)) {
    throw new Error('Only SELECT queries are allowed.')
  }
  return body
}
