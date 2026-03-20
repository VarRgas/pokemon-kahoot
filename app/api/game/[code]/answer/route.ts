import { NextResponse } from 'next/server';
import { SubmitAnswerUseCase } from '@/application/use-cases';
import {
  InMemoryRoomRepository,
  InMemoryPlayerRepository,
  InMemoryQuestionRepository,
  InMemoryAnswerRepository,
} from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const playerRepository = new InMemoryPlayerRepository();
const questionRepository = new InMemoryQuestionRepository();
const answerRepository = new InMemoryAnswerRepository();

const submitAnswerUseCase = new SubmitAnswerUseCase(
  roomRepository,
  playerRepository,
  questionRepository,
  answerRepository
);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const { playerId, questionId, selectedIndex } = body;

    if (!playerId || !questionId || selectedIndex === undefined) {
      return NextResponse.json(
        { error: 'playerId, questionId and selectedIndex are required' },
        { status: 400 }
      );
    }

    const result = await submitAnswerUseCase.execute({
      roomCode: code,
      playerId,
      questionId,
      selectedIndex,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to submit answer';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
