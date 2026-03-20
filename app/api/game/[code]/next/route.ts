import { NextResponse } from 'next/server';
import { NextQuestionUseCase } from '@/application/use-cases';
import { roomRepository, playerRepository, sessionRepository, questionRepository, answerRepository } from '@/infra/repositories';

const nextQuestionUseCase = new NextQuestionUseCase(
  roomRepository,
  playerRepository,
  sessionRepository,
  questionRepository,
  answerRepository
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
