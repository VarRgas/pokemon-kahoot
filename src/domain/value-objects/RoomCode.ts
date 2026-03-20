export class RoomCode {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(): RoomCode {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    return new RoomCode(code);
  }

  static fromString(code: string): RoomCode {
    const normalized = code.toUpperCase().trim();
    if (normalized.length < 4) {
      throw new Error('Room code must be at least 4 characters');
    }
    return new RoomCode(normalized);
  }

  toString(): string {
    return this.value;
  }

  equals(other: RoomCode): boolean {
    return this.value === other.value;
  }
}
