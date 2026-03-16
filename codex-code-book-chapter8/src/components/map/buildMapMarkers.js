import { ROUTES } from '../../app/navigation/routes.js';
import { MAP_MARKER_STYLE } from '../../constants/mapMarkerStyle.js';
import { hasLocation } from '../../event/hasLocation.js';

export function buildMapMarkers(events) {
  return events.filter(hasLocation).map((event) => ({
    id: event.id,
    latitude: event.latitude,
    longitude: event.longitude,
    photoUri: event.photoUri,
    style: { ...MAP_MARKER_STYLE },
    navigateTo: {
      screen: ROUTES.ENTRY_DETAIL,
      params: { eventId: event.id },
    },
  }));
}
