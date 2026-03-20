import { IRoomRepository } from '../../domain/repositories';
import { IPlayerRepository } from '../../domain/repositories';
import { Player, Room } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface GetLobbyInput {
  roomCode: string;
}

export interface GetLobbyOutput {
  room: Room;
  players: Player[];
}

export class GetLobbyUseCase {
  constructor(
    private roomRepository: IRoomRepository,
    private playerRepository: IPlayerRepository
  ) {}

  async execute(input: GetLobbyInput): Promise<GetLobbyOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const room = await this.roomRepository.findByCode(code);

    if (!room) {
      throw new Error('Room not found');
    }

    const players = await this.playerRepository.findByRoom(code.toString());

    return { room, players };
  }
}
