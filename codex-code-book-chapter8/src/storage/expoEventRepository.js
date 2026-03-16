import * as SQLite from 'expo-sqlite';

function mapRowToEvent(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    photoUri: row.photo_uri,
    audioUri: row.audio_uri || undefined,
    latitude: typeof row.latitude === 'number' ? row.latitude : undefined,
    longitude: typeof row.longitude === 'number' ? row.longitude : undefined,
    createdAt: row.created_at,
    hasAudio: Boolean(row.has_audio),
    addressText: row.address_text || undefined,
  };
}

export class ExpoEventRepository {
  constructor({ databaseName = 'lifelog.db' } = {}) {
    this.databasePromise = SQLite.openDatabaseAsync(databaseName);
    this.schemaReadyPromise = null;
  }

  async ensureSchema() {
    if (!this.schemaReadyPromise) {
      this.schemaReadyPromise = (async () => {
        const db = await this.databasePromise;
        await db.execAsync(`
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
      })();
    }

    await this.schemaReadyPromise;
  }

  async save(event) {
    await this.ensureSchema();
    const db = await this.databasePromise;

    await db.runAsync(
      `
        INSERT INTO events (
          id,
          photo_uri,
          audio_uri,
          latitude,
          longitude,
          created_at,
          has_audio,
          address_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          photo_uri = excluded.photo_uri,
          audio_uri = excluded.audio_uri,
          latitude = excluded.latitude,
          longitude = excluded.longitude,
          created_at = excluded.created_at,
          has_audio = excluded.has_audio,
          address_text = excluded.address_text
      `,
      [
        event.id,
        event.photoUri,
        event.audioUri || null,
        event.latitude ?? null,
        event.longitude ?? null,
        event.createdAt,
        event.hasAudio ? 1 : 0,
        event.addressText || null,
      ]
    );

    return event;
  }

  async findAll() {
    await this.ensureSchema();
    const db = await this.databasePromise;
    const rows = await db.getAllAsync(
      `
        SELECT
          id,
          photo_uri,
          audio_uri,
          latitude,
          longitude,
          created_at,
          has_audio,
          address_text
        FROM events
        ORDER BY created_at DESC
      `
    );
    return rows.map(mapRowToEvent);
  }

  async findById(id) {
    await this.ensureSchema();
    const db = await this.databasePromise;
    const row = await db.getFirstAsync(
      `
        SELECT
          id,
          photo_uri,
          audio_uri,
          latitude,
          longitude,
          created_at,
          has_audio,
          address_text
        FROM events
        WHERE id = ?
      `,
      [id]
    );
    return mapRowToEvent(row);
  }
}
