import { NextResponse } from 'next/server';
import { GetLobbyUseCase } from '@/application/use-cases';
import { roomRepository, playerRepository } from '@/infra/repositories';

const getLobbyUseCase = new GetLobbyUseCase(roomRepository, playerRepository);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { players } = await getLobbyUseCase.execute({ roomCode: code });

    return NextResponse.json({ players });
  } catch (error) {
    return NextResponse.json(
      { error: 'Room not found' },
      { status: 404 }
    );
  }
}
