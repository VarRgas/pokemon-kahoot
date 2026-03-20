import { NextResponse } from 'next/server';
import { JoinRoomUseCase } from '@/application/use-cases';
import { roomRepository, playerRepository } from '@/infra/repositories';

const joinRoomUseCase = new JoinRoomUseCase(roomRepository, playerRepository);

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

    const result = await joinRoomUseCase.execute({ roomCode: code, playerName });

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
