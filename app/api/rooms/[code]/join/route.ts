import { NextResponse } from 'next/server';
import { JoinRoomUseCase } from '@/application/use-cases';
import { InMemoryRoomRepository, InMemoryPlayerRepository } from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const playerRepository = new InMemoryPlayerRepository();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { playerName } = body;

    if (!playerName || typeof playerName !== 'string') {
      return NextResponse.json(
        { error: 'playerName is required' },
        { status: 400 }
      );
    }

    const useCase = new JoinRoomUseCase(roomRepository, playerRepository);
    const result = await useCase.execute({ roomCode: code, playerName });

    return NextResponse.json({
      playerId: result.playerId,
      room: result.room,
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to join room';
    return NextResponse.json(
      { error: message },
      { status: 400 }
    );
  }
}
