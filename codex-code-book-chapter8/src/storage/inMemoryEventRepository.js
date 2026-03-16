export class InMemoryEventRepository {
  constructor(seedEvents = []) {
    this.items = new Map();
    for (const event of seedEvents) {
      this.items.set(event.id, { ...event });
    }
  }

  async save(event) {
    this.items.set(event.id, { ...event });
    return event;
  }

  async findAll() {
    return Array.from(this.items.values());
  }

  async findById(id) {
    return this.items.get(id) || null;
  }
}
