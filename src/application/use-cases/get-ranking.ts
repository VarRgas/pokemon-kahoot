import { IPlayerRepository } from '../../domain/repositories';
import { Player } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface GetRankingInput {
  roomCode: string;
}

export interface GetRankingPlayer {
  id: string;
  name: string;
  score: number;
  isHost: boolean;
}

export interface GetRankingOutput {
  players: GetRankingPlayer[];
}

export class GetRankingUseCase {
  constructor(private readonly playerRepository: IPlayerRepository) {}

  async execute(input: GetRankingInput): Promise<GetRankingOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const players = await this.playerRepository.findByRoom(code);

    const sorted = players
      .sort((a, b) => b.score - a.score)
      .map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score,
        isHost: p.isHost,
      }));

    return { players: sorted };
  }
}
