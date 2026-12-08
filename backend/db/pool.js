import mysql from 'mysql2/promise';
import { HttpError } from '../utils/HttpError.js';
import { SCHEMA } from './schema.js';

let pool;
let tablesReady; // settles once SCHEMA has run in this process

function databaseUrl() {
  if (!process.env.DATABASE_URL) throw new HttpError(503, 'The store’s database isn’t set up on this server yet.');
  return process.env.DATABASE_URL;
}

// One shared MySQL pool from DATABASE_URL. Every connection runs in UTC to match `timezone: 'Z'`.
export function db() {
  if (!pool) {
    pool = mysql.createPool({ uri: databaseUrl(), connectionLimit: 10, timezone: 'Z', charset: 'utf8mb4' });
    pool.on('connection', connection => connection.query("SET time_zone = '+00:00'", error => error && console.error(error)));
  }
  return pool;
}

// Creates any missing tables the first time this process touches the database. If it fails, the next query retries.
export function ensureTables() {
  tablesReady ??= (async () => {
    const connection = await mysql.createConnection({ uri: databaseUrl(), multipleStatements: true });
    try {
      await connection.query(SCHEMA);
    } finally {
      await connection.end();
    }
  })().catch(error => {
    tablesReady = undefined;
    throw error;
  });
  return tablesReady;
}

// `query` (not `execute`) so IN (...) lists and LIMIT values work with any number of parameters.
export async function query(sql, params = [], connection = null) {
  await ensureTables();
  const [rows] = await (connection ?? db()).query(sql, params);
  return rows;
}

// Runs work(connection) as one transaction: committed if it returns, rolled back if it throws.
export async function transaction(work) {
  await ensureTables();
  const connection = await db().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function closeDb() {
  await pool?.end();
  pool = undefined;
}
