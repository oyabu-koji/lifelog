import { describe, expect, it } from 'vitest';
import { buildMapMarkers } from './buildMapMarkers.js';
import { ROUTES } from '../../app/navigation/routes.js';

describe('buildMapMarkers', () => {
  it('位置情報付きeventのみマーカー化し、UI仕様を反映する', () => {
    const markers = buildMapMarkers([
      {
        id: 'with-location',
        photoUri: 'file:///photo-1.jpg',
        latitude: 35.681236,
        longitude: 139.767125,
      },
      {
        id: 'without-location',
        photoUri: 'file:///photo-2.jpg',
      },
    ]);

    expect(markers).toHaveLength(1);
    expect(markers[0]).toMatchObject({
      id: 'with-location',
      style: {
        width: 44,
        height: 44,
        borderRadius: 8,
        borderWidth: 2,
      },
      navigateTo: {
        screen: ROUTES.ENTRY_DETAIL,
        params: { eventId: 'with-location' },
      },
    });
  });
});
