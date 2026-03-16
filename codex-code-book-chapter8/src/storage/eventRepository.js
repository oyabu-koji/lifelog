import {
  createSqliteClient,
  initializeEventSchema,
} from './sqliteClient.js';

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

export class SQLiteEventRepository {
  constructor({ db, dbPath } = {}) {
    this.ownsConnection = !db;
    this.db = db || createSqliteClient({ dbPath });
    initializeEventSchema(this.db);
  }

  async save(event) {
    const statement = this.db.prepare(`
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
    `);

    statement.run(
      event.id,
      event.photoUri,
      event.audioUri || null,
      event.latitude ?? null,
      event.longitude ?? null,
      event.createdAt,
      event.hasAudio ? 1 : 0,
      event.addressText || null
    );

    return event;
  }

  async findAll() {
    const rows = this.db
      .prepare(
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
      )
      .all();

    return rows.map(mapRowToEvent);
  }

  async findById(id) {
    const row = this.db
      .prepare(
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
        `
      )
      .get(id);

    return mapRowToEvent(row);
  }

  close() {
    if (this.ownsConnection) {
      this.db.close();
    }
  }
}
