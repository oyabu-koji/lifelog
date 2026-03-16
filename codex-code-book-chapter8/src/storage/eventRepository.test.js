import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SQLiteEventRepository } from './eventRepository.js';

function createTemporaryDbPath() {
  const root = mkdtempSync(join(tmpdir(), 'lifelog-test-'));
  return {
    root,
    dbPath: join(root, 'events.sqlite'),
  };
}

function buildEvent(overrides = {}) {
  return {
    id: overrides.id || 'event-id',
    photoUri: overrides.photoUri || 'file:///photo.jpg',
    audioUri: overrides.audioUri,
    latitude: overrides.latitude,
    longitude: overrides.longitude,
    createdAt: overrides.createdAt || '2026-03-11T10:00:00.000Z',
    hasAudio: Boolean(overrides.audioUri),
    addressText: overrides.addressText,
  };
}

describe('SQLiteEventRepository', () => {
  it('save/findByIdでイベントを保存・取得できる', async () => {
    const { root, dbPath } = createTemporaryDbPath();
    const repository = new SQLiteEventRepository({ dbPath });

    try {
      const event = buildEvent({ id: 'e-1', audioUri: 'file:///a.m4a' });
      await repository.save(event);

      const saved = await repository.findById('e-1');
      expect(saved).toEqual(event);
    } finally {
      repository.close();
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('findAllはcreatedAt降順で返す', async () => {
    const { root, dbPath } = createTemporaryDbPath();
    const repository = new SQLiteEventRepository({ dbPath });

    try {
      await repository.save(
        buildEvent({ id: 'old', createdAt: '2026-03-11T08:00:00.000Z' })
      );
      await repository.save(
        buildEvent({ id: 'new', createdAt: '2026-03-11T12:00:00.000Z' })
      );
      await repository.save(
        buildEvent({ id: 'mid', createdAt: '2026-03-11T10:00:00.000Z' })
      );

      const list = await repository.findAll();
      expect(list.map((event) => event.id)).toEqual(['new', 'mid', 'old']);
    } finally {
      repository.close();
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('再オープン後も保存データを復元できる', async () => {
    const { root, dbPath } = createTemporaryDbPath();
    const firstRepository = new SQLiteEventRepository({ dbPath });

    try {
      await firstRepository.save(buildEvent({ id: 'persisted' }));
      firstRepository.close();

      const secondRepository = new SQLiteEventRepository({ dbPath });
      try {
        const persisted = await secondRepository.findById('persisted');
        expect(persisted?.id).toBe('persisted');
      } finally {
        secondRepository.close();
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
