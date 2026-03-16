import { describe, expect, it } from 'vitest';
import { buildTimelineItems } from './buildTimelineItems.js';
import { ROUTES } from '../../app/navigation/routes.js';

describe('buildTimelineItems', () => {
  it('createdAt降順で表示モデルを生成する', () => {
    const items = buildTimelineItems([
      {
        id: 'old',
        photoUri: 'file:///old.jpg',
        createdAt: '2026-03-11T08:00:00.000Z',
        hasAudio: false,
      },
      {
        id: 'new',
        photoUri: 'file:///new.jpg',
        createdAt: '2026-03-11T12:00:00.000Z',
        hasAudio: true,
      },
    ]);

    expect(items.map((item) => item.id)).toEqual(['new', 'old']);
    expect(items[0].route).toEqual({
      screen: ROUTES.ENTRY_DETAIL,
      params: { eventId: 'new' },
    });
  });
});
