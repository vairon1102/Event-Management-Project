import { QueryResult, QueryResultRow } from 'pg';

/**
 * Helper function to safely execute database queries
 */
export async function queryDB<T extends QueryResultRow = any>(
  query: string,
  params: any[] = []
): Promise<T[]> {
  const { default: pool } = await import('../config/database');
  try {
    const result = await pool.query<T>(query, params);
    return result.rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

/**
 * Helper function to execute a single row query
 */
export async function queryOne<T extends QueryResultRow = any>(
  query: string,
  params: any[] = []
): Promise<T | null> {
  const rows = await queryDB<T>(query, params);
  return rows.length > 0 ? rows[0] : null;
}

