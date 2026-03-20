import { NextResponse } from 'next/server';
import { CreateRoomUseCase } from '@/application/use-cases';
import { InMemoryRoomRepository, InMemoryPlayerRepository } from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const playerRepository = new InMemoryPlayerRepository();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { hostName } = body;

    if (!hostName || typeof hostName !== 'string') {
      return NextResponse.json(
        { error: 'hostName is required' },
        { status: 400 }
      );
    }

    const useCase = new CreateRoomUseCase(roomRepository, playerRepository);
    const result = await useCase.execute({ hostName });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 }
    );
  }
}
