export class ValidationError extends Error {
  constructor(message, code = 'VALIDATION_ERROR') {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
  }
}

export function normalizeEventInput(input) {
  return {
    photoUri: input?.photoUri?.trim() || '',
    audioUri: input?.audioUri?.trim() || undefined,
    latitude:
      typeof input?.latitude === 'number' ? input.latitude : undefined,
    longitude:
      typeof input?.longitude === 'number' ? input.longitude : undefined,
    addressText: input?.addressText?.trim() || undefined,
  };
}

export function validateEventInput(input) {
  if (!input?.photoUri || input.photoUri.trim() === '') {
    throw new ValidationError('Photo is required', 'PHOTO_REQUIRED');
  }
  return true;
}
