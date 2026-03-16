import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import process from 'node:process';

const require = createRequire(import.meta.url);

function loadDatabaseSync() {
  const sqliteModule = require('node:sqlite');
  return sqliteModule.DatabaseSync;
}

export const DEFAULT_DB_PATH = resolve(
  process.cwd(),
  '.data',
  'lifelog.sqlite'
);

export function createSqliteClient({ dbPath = DEFAULT_DB_PATH } = {}) {
  const DatabaseSync = loadDatabaseSync();
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  return db;
}

export function initializeEventSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      photo_uri TEXT NOT NULL,
      audio_uri TEXT,
      latitude REAL,
      longitude REAL,
      created_at TEXT NOT NULL,
      has_audio INTEGER NOT NULL,
      address_text TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_events_created_at_desc
    ON events (created_at DESC);
  `);
}
