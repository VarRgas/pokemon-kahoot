import { NextResponse } from 'next/server';
import { GetCurrentQuestionUseCase } from '@/application/use-cases';
import { InMemoryQuestionRepository } from '@/infra/repositories';

const questionRepository = new InMemoryQuestionRepository();
const getCurrentQuestionUseCase = new GetCurrentQuestionUseCase(questionRepository);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const questionIndexStr = searchParams.get('questionIndex');
    const questionIndex = parseInt(questionIndexStr || '0', 10);

    const result = getCurrentQuestionUseCase.execute({
      roomCode: code,
      questionIndex,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get question';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
