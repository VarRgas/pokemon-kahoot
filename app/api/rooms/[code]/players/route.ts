import { NextResponse } from 'next/server';
import { GetLobbyUseCase } from '@/application/use-cases';
import { InMemoryRoomRepository, InMemoryPlayerRepository } from '@/infra/repositories';

const roomRepository = new InMemoryRoomRepository();
const playerRepository = new InMemoryPlayerRepository();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const useCase = new GetLobbyUseCase(roomRepository, playerRepository);
    const { players } = await useCase.execute({ roomCode: code });

    return NextResponse.json({ players });
  } catch (error) {
    return NextResponse.json(
      { error: 'Room not found' },
      { status: 404 }
    );
  }
}
