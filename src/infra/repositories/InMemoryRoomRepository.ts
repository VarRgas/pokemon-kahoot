import { IRoomRepository } from '../../domain/repositories';
import { Room, RoomCode } from '../../domain/entities';

const rooms = new Map<string, Room>();

export class InMemoryRoomRepository implements IRoomRepository {
  async create(room: Room): Promise<Room> {
    rooms.set(room.code, room);
    return room;
  }

  async findByCode(code: RoomCode): Promise<Room | null> {
    return rooms.get(code.value) ?? null;
  }

  async update(room: Room): Promise<Room> {
    rooms.set(room.code, room);
    return room;
  }

  async delete(code: RoomCode): Promise<void> {
    rooms.delete(code.value);
  }
}
