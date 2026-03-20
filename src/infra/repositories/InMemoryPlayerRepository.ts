import { IPlayerRepository } from '../../domain/repositories';
import { Player, PlayerId, RoomCode } from '../../domain/entities';

const players = new Map<PlayerId, Player>();

export class InMemoryPlayerRepository implements IPlayerRepository {
  async create(player: Player): Promise<Player> {
    players.set(player.id, player);
    return player;
  }

  async findById(id: PlayerId): Promise<Player | null> {
    return players.get(id) ?? null;
  }

  async findByRoom(code: RoomCode): Promise<Player[]> {
    return Array.from(players.values()).filter(
      (p) => p.roomCode === code.value
    );
  }

  async update(player: Player): Promise<Player> {
    players.set(player.id, player);
    return player;
  }

  async delete(id: PlayerId): Promise<void> {
    players.delete(id);
  }
}
