// Creates the database named in DATABASE_URL (if missing) and its tables.
import mysql from 'mysql2/promise';
import { SCHEMA } from './schema.js';

export async function setupDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing. Add it to backend/.env, e.g. mysql://root:PASSWORD@localhost:3306/divineeasstitva');
  const target = new URL(url);
  const database = decodeURIComponent(target.pathname.slice(1));
  if (!/^\w+$/.test(database)) throw new Error('DATABASE_URL must end with a database name made of letters, numbers or underscores.');
  target.pathname = '/';
  const server = await mysql.createConnection({ uri: target.toString(), multipleStatements: true });
  try {
    await server.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await server.query(`USE \`${database}\``);
    await server.query(SCHEMA);
    const [tables] = await server.query('SHOW TABLES');
    return `Database "${database}" ready with tables: ${tables.map(row => Object.values(row)[0]).join(', ')}`;
  } finally {
    await server.end();
  }
}
