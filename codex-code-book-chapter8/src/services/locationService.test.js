import { describe, expect, it } from 'vitest';
import { LocationService } from './locationService.js';

describe('LocationService', () => {
  it('現在地と住所文字列を返す', async () => {
    const service = new LocationService({
      locationApi: {
        Accuracy: { Balanced: 'balanced' },
        async requestForegroundPermissionsAsync() {
          return { granted: true };
        },
        async getCurrentPositionAsync() {
          return {
            coords: {
              latitude: 35.681236,
              longitude: 139.767125,
            },
          };
        },
        async reverseGeocodeAsync() {
          return [
            {
              name: 'Tokyo Station',
              city: 'Tokyo',
              country: 'Japan',
            },
          ];
        },
      },
    });

    await expect(service.getCurrentLocation()).resolves.toEqual({
      latitude: 35.681236,
      longitude: 139.767125,
      addressText: 'Tokyo Station, Tokyo, Japan',
    });
  });

  it('権限拒否時はエラーを投げる', async () => {
    const service = new LocationService({
      locationApi: {
        async requestForegroundPermissionsAsync() {
          return { granted: false };
        },
      },
    });

    await expect(service.getCurrentLocation()).rejects.toThrow(
      'LOCATION_PERMISSION_DENIED'
    );
  });
});
