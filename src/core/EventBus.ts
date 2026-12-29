// Một kênh cho một loại sự kiện. Mỗi ván tự tạo các kênh của mình.
export class EventBus<T = void> {
  private readonly listeners = new Set<(event: T) => void>();

  subscribe(listener: (event: T) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event: T) {
    for (const listener of this.listeners) listener(event);
  }
}
