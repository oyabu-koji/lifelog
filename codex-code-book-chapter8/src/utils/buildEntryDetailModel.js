import { hasLocation } from '../event/hasLocation.js';

function formatLocationText(event) {
  if (!hasLocation(event)) {
    return '位置情報なし';
  }
  if (event.addressText) {
    return event.addressText;
  }
  return `${event.latitude}, ${event.longitude}`;
}

export function buildEntryDetailModel(event) {
  return {
    id: event.id,
    photoUri: event.photoUri,
    createdAt: event.createdAt,
    audioUri: event.audioUri || null,
    latitude: event.latitude,
    longitude: event.longitude,
    showAudioPlayer: Boolean(event.hasAudio && event.audioUri),
    showMapPreview: hasLocation(event),
    locationText: formatLocationText(event),
  };
}
