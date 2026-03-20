import { NextResponse } from 'next/server';
import { StartGameUseCase } from '@/application/use-cases';
import { InMemoryRoomRepository, InMemoryGameSessionRepository } from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const sessionRepository = new InMemoryGameSessionRepository();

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

    const useCase = new StartGameUseCase(roomRepository, sessionRepository);
    const result = await useCase.execute({ roomCode: code, playerId });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to start game';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
