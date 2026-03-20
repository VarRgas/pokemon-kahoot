import { NextResponse } from 'next/server';
import { GetRankingUseCase } from '@/application/use-cases';
import { InMemoryPlayerRepository } from '@/infra/repositories';

const playerRepository = new InMemoryPlayerRepository();
const getRankingUseCase = new GetRankingUseCase(playerRepository);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const result = await getRankingUseCase.execute({ roomCode: code });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get ranking';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
