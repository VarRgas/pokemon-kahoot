import { NextResponse } from 'next/server';
import { NextQuestionUseCase } from '@/application/use-cases';
import {
  InMemoryRoomRepository,
  InMemoryPlayerRepository,
  InMemoryGameSessionRepository,
  InMemoryQuestionRepository,
} from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const playerRepository = new InMemoryPlayerRepository();
const sessionRepository = new InMemoryGameSessionRepository();
const questionRepository = new InMemoryQuestionRepository();

const nextQuestionUseCase = new NextQuestionUseCase(
  roomRepository,
  playerRepository,
  sessionRepository,
  questionRepository
);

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

    const result = await nextQuestionUseCase.execute({
      roomCode: code,
      playerId,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to advance';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
