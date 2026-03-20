import { Player, PlayerId, RoomCode } from '../entities';

export interface IPlayerRepository {
  create(player: Player): Promise<Player>;
  findById(id: PlayerId): Promise<Player | null>;
  findByRoom(roomCode: RoomCode): Promise<Player[]>;
  update(player: Player): Promise<Player>;
  delete(id: PlayerId): Promise<void>;
}
