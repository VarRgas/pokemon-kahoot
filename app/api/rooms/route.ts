import { NextResponse } from 'next/server';
import { CreateRoomUseCase } from '@/application/use-cases';
import { roomRepository, playerRepository } from '@/infra/repositories';

const createRoomUseCase = new CreateRoomUseCase(roomRepository, playerRepository);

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

    const result = await createRoomUseCase.execute({ hostName });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create room' },
      { status: 500 }
    );
  }
}
