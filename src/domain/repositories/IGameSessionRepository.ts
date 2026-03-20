import { GameSession } from '../entities';

export interface IGameSessionRepository {
  create(session: GameSession): Promise<GameSession>;
  findByRoomCode(roomCode: string): Promise<GameSession | null>;
  update(session: GameSession): Promise<GameSession>;
  delete(roomCode: string): Promise<void>;
}
