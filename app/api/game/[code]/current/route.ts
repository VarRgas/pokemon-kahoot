import { NextResponse } from 'next/server';
import { GetCurrentQuestionForSessionUseCase } from '@/application/use-cases';
import { InMemoryGameSessionRepository, InMemoryRoomRepository, InMemoryQuestionRepository } from '@/infra/repositories';
import { RoomCode } from '@/domain/value-objects';

const sessionRepository = new InMemoryGameSessionRepository();
const roomRepository = new InMemoryRoomRepository();
const questionRepository = new InMemoryQuestionRepository();

const getCurrentQuestionUseCase = new GetCurrentQuestionForSessionUseCase(
  sessionRepository,
  questionRepository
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
