import { Room, RoomCode } from '../entities';

export interface IRoomRepository {
  create(room: Room): Promise<Room>;
  findByCode(code: RoomCode): Promise<Room | null>;
  update(room: Room): Promise<Room>;
  delete(code: RoomCode): Promise<void>;
}
