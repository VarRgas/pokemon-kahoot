import { IRoomRepository, IPlayerRepository } from '../../domain/repositories';
import { Player, Room } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface JoinRoomInput {
  roomCode: string;
  playerName: string;
}

export interface JoinRoomOutput {
  playerId: string;
  room: Room;
}

export class JoinRoomUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly playerRepository: IPlayerRepository
  ) {}

  async execute(input: JoinRoomInput): Promise<JoinRoomOutput> {
    const playerName = input.playerName.trim();

    if (!playerName) {
      throw new Error('Player name is required');
    }

    const code = RoomCode.fromString(input.roomCode);
    const room = await this.roomRepository.findByCode(code);

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status !== 'lobby') {
      throw new Error('Game already started');
    }

    const existingPlayers = await this.playerRepository.findByRoom(code.toString());
    const isDuplicate = existingPlayers.some(
      (p) => p.name.toLowerCase() === playerName.toLowerCase()
    );

    if (isDuplicate) {
      throw new Error('Player name already taken in this room');
    }

    const playerId = crypto.randomUUID();
    const player: Player = {
      id: playerId,
      name: playerName,
      roomCode: code.toString(),
      isHost: false,
      score: 0,
      joinedAt: new Date(),
    };

    await this.playerRepository.create(player);

    return { playerId, room };
  }
}
