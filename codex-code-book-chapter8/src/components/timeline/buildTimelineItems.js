import { ROUTES } from '../../app/navigation/routes.js';

function toTimestamp(value) {
  return new Date(value).getTime();
}

export function buildTimelineItems(events) {
  return [...events]
    .sort((left, right) => toTimestamp(right.createdAt) - toTimestamp(left.createdAt))
    .map((event) => ({
      id: event.id,
      photoUri: event.photoUri,
      createdAt: event.createdAt,
      hasAudio: Boolean(event.hasAudio),
      route: {
        screen: ROUTES.ENTRY_DETAIL,
        params: { eventId: event.id },
      },
    }));
}
