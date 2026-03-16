import { describe, expect, it } from 'vitest';
import { buildEntryDetailModel } from './buildEntryDetailModel.js';

function buildEvent(overrides = {}) {
  return {
    id: 'event-id',
    photoUri: 'file:///photo.jpg',
    audioUri: undefined,
    latitude: undefined,
    longitude: undefined,
    createdAt: '2026-03-11T10:00:00.000Z',
    hasAudio: false,
    addressText: undefined,
    ...overrides,
  };
}

describe('buildEntryDetailModel', () => {
  it('音声ありイベントは再生UIを表示する', () => {
    const model = buildEntryDetailModel(
      buildEvent({
        audioUri: 'file:///audio.m4a',
        hasAudio: true,
      })
    );

    expect(model.showAudioPlayer).toBe(true);
    expect(model.audioUri).toBe('file:///audio.m4a');
  });

  it('位置情報がない場合は位置情報なしを表示する', () => {
    const model = buildEntryDetailModel(buildEvent());
    expect(model.showMapPreview).toBe(false);
    expect(model.locationText).toBe('位置情報なし');
  });
});
