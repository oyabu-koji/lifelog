import { describe, expect, it } from 'vitest';
import { EventService } from './eventService.js';
import { InMemoryEventRepository } from '../storage/inMemoryEventRepository.js';

function buildEvent(overrides = {}) {
  return {
    id: overrides.id || 'event-id',
    photoUri: 'file:///photo.jpg',
    audioUri: undefined,
    latitude: undefined,
    longitude: undefined,
    createdAt: overrides.createdAt || '2026-03-11T00:00:00.000Z',
    hasAudio: false,
    addressText: undefined,
    ...overrides,
  };
}

describe('EventService', () => {
  it('保存時にidとcreatedAtを生成する', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService({
      repository,
      idGenerator: () => 'event-001',
      nowProvider: () => '2026-03-11T10:00:00.000Z',
    });

    const event = await service.createEvent({ photoUri: 'file:///photo.jpg' });

    expect(event).toMatchObject({
      id: 'event-001',
      photoUri: 'file:///photo.jpg',
      createdAt: '2026-03-11T10:00:00.000Z',
      hasAudio: false,
    });
  });

  it('音声URIがある場合はhasAudioをtrueにする', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService({
      repository,
      idGenerator: () => 'event-002',
      nowProvider: () => '2026-03-11T10:00:00.000Z',
    });

    const event = await service.createEvent({
      photoUri: 'file:///photo.jpg',
      audioUri: 'file:///audio.m4a',
    });

    expect(event.hasAudio).toBe(true);
    expect(event.audioUri).toBe('file:///audio.m4a');
  });

  it('位置情報付き入力をそのまま保存する', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService({
      repository,
      idGenerator: () => 'event-003',
      nowProvider: () => '2026-03-11T10:00:00.000Z',
    });

    const event = await service.createEvent({
      photoUri: 'file:///photo.jpg',
      latitude: 35.0,
      longitude: 139.0,
      addressText: 'Tokyo Station',
    });
    expect(event.latitude).toBe(35.0);
    expect(event.longitude).toBe(139.0);
    expect(event.addressText).toBe('Tokyo Station');
  });

  it('一覧取得時はcreatedAt降順で返す', async () => {
    const repository = new InMemoryEventRepository([
      buildEvent({ id: 'a', createdAt: '2026-03-11T09:00:00.000Z' }),
      buildEvent({ id: 'b', createdAt: '2026-03-11T12:00:00.000Z' }),
      buildEvent({ id: 'c', createdAt: '2026-03-11T11:00:00.000Z' }),
    ]);
    const service = new EventService({ repository });

    const events = await service.listEvents();
    expect(events.map((event) => event.id)).toEqual(['b', 'c', 'a']);
  });
});
