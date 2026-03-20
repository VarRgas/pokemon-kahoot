import { NextResponse } from 'next/server';
import { StartGameUseCase } from '@/application/use-cases';
import { roomRepository, sessionRepository } from '@/infra/repositories';

const startGameUseCase = new StartGameUseCase(roomRepository, sessionRepository);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const playerId = request.headers.get('x-player-id');

    if (!playerId) {
      return NextResponse.json(
        { error: 'Player ID required' },
        { status: 401 }
      );
    }

    const result = await startGameUseCase.execute({ roomCode: code, playerId });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to start game';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
