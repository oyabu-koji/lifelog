import {
  normalizeEventInput,
  validateEventInput,
} from '../event/validateEventInput.js';
import { generateUuid } from '../utils/generateUuid.js';

function toTimestamp(value) {
  return new Date(value).getTime();
}

export class EventService {
  constructor({
    repository,
    idGenerator = generateUuid,
    nowProvider = () => new Date().toISOString(),
  }) {
    this.repository = repository;
    this.idGenerator = idGenerator;
    this.nowProvider = nowProvider;
  }

  async createEvent(input) {
    const normalizedInput = normalizeEventInput(input);
    validateEventInput(normalizedInput);

    const event = {
      id: this.idGenerator(),
      photoUri: normalizedInput.photoUri,
      audioUri: normalizedInput.audioUri,
      latitude: normalizedInput.latitude,
      longitude: normalizedInput.longitude,
      createdAt: this.nowProvider(),
      hasAudio: Boolean(normalizedInput.audioUri),
      addressText: normalizedInput.addressText,
    };

    await this.repository.save(event);
    return event;
  }

  async listEvents() {
    const events = await this.repository.findAll();
    return [...events].sort(
      (left, right) => toTimestamp(right.createdAt) - toTimestamp(left.createdAt)
    );
  }

  async getEventById(id) {
    return this.repository.findById(id);
  }
}
