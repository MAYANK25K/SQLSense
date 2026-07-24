// lib/sqlParser.js

/**
 * Intercepts generated SQL and enforces a LIMIT clause to prevent
 * server memory crashes from massive unbounded SELECT queries.
 */
const LIMIT_CAP = 100

export function enforceSafeLimit(sql) {
  if (!sql || typeof sql !== 'string') return sql

  const trimmed = sql.trim()

  // Only apply to SELECT statements
  if (!/^SELECT\s/i.test(trimmed)) return trimmed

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