import { IRoomRepository, IPlayerRepository } from '../../domain/repositories';
import { Player, Room } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface CreateRoomInput {
  hostName: string;
}

export interface CreateRoomOutput {
  roomCode: string;
  playerId: string;
}

export class CreateRoomUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly playerRepository: IPlayerRepository
  ) {}

  async execute(input: CreateRoomInput): Promise<CreateRoomOutput> {
    const hostName = input.hostName.trim();

    if (!hostName) {
      throw new Error('Host name is required');
    }

    const roomCode = RoomCode.create();
    const playerId = crypto.randomUUID();

    const room: Room = {
      code: roomCode.toString(),
      hostId: playerId,
      status: 'lobby',
      createdAt: new Date(),
    };

    const hostPlayer: Player = {
      id: playerId,
      name: hostName,
      roomCode: roomCode.toString(),
      isHost: true,
      score: 0,
      joinedAt: new Date(),
    };

    await this.roomRepository.create(room);
    await this.playerRepository.create(hostPlayer);

    return {
      roomCode: roomCode.toString(),
      playerId,
    };
  }
}
