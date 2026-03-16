export function hasLocation(event) {
  return (
    typeof event?.latitude === 'number' &&
    Number.isFinite(event.latitude) &&
    typeof event?.longitude === 'number' &&
    Number.isFinite(event.longitude)
  );
}
