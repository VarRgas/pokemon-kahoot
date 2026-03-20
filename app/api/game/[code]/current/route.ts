import { NextResponse } from 'next/server';
import { GetCurrentQuestionForSessionUseCase } from '@/application/use-cases';
import { sessionRepository, questionRepository, playerRepository, answerRepository, roomRepository } from '@/infra/repositories';
import { RoomCode } from '@/domain/value-objects';

const getCurrentQuestionUseCase = new GetCurrentQuestionForSessionUseCase(
  sessionRepository,
  questionRepository,
  playerRepository,
  answerRepository
);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const result = await getCurrentQuestionUseCase.execute({ roomCode: code });

    const room = await roomRepository.findByCode(RoomCode.fromString(code));

    return NextResponse.json({
      ...result,
      hostId: room?.hostId ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get current question';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
