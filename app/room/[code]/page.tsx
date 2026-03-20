'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Player {
  id: string;
  name: string;
  isHost: boolean;
}

interface Room {
  code: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'finished';
}

interface LobbyData {
  room: Room;
  players: Player[];
}

export default function LobbyPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const [lobby, setLobby] = useState<LobbyData | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  async function fetchLobby() {
    try {
      const res = await fetch(`/api/rooms/${code}`);

      if (!res.ok) {
        setError('Sala não encontrada');
        setLobby(null);
        return;
      }

      const data = await res.json();
      setError('');
      setLobby(data);
    } catch {
      setError('Erro ao buscar sala');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStartGame() {
    setIsStarting(true);
    setError('');

    try {
      const res = await fetch(`/api/rooms/${code}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-player-id': playerId || '',
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao iniciar jogo');
        return;
      }

      router.push(`/game/${code}`);
    } catch {
      setError('Erro ao iniciar jogo');
    } finally {
      setIsStarting(false);
    }
  }

  useEffect(() => {
    setPlayerId(sessionStorage.getItem('playerId'));
  }, []);

  useEffect(() => {
    fetchLobby();
    const interval = setInterval(fetchLobby, 3000);
    return () => clearInterval(interval);
  }, [code]);

  useEffect(() => {
    if (lobby?.room.status === 'playing') {
      router.push(`/game/${code}`);
    }
  }, [lobby, code, router]);

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[--color-primary] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p style={{ color: '#9A3412' }}>Carregando lobby...</p>
        </div>
      </main>
    );
  }

  if (error && !lobby) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-[--color-border] p-8 text-center max-w-md">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#FEE2E2' }}>
            <svg className="w-8 h-8" fill="none" stroke="#EF4444" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-lg font-medium" style={{ color: '#EF4444' }}>{error}</p>
          <a href="/" className="mt-6 inline-block font-semibold hover:underline" style={{ color: '#F97316' }}>
            Voltar ao início
          </a>
        </div>
      </main>
    );
  }

  if (!lobby) return null;

  const isHost = lobby.room.hostId === playerId;

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[--color-background] to-orange-100">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: '#F97316' }}>
            Sagrav Quiz
          </h1>
          <p style={{ color: '#9A3412' }}>
            Aguardando jogadores...
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[--color-border] overflow-hidden">
          <div className="p-4 text-center" style={{ backgroundColor: '#F97316' }}>
            <p className="text-sm font-semibold" style={{ color: '#FFF7ED' }}>Código da sala</p>
            <p className="text-3xl font-mono font-bold tracking-widest mt-1" style={{ color: '#FFFFFF' }}>
              {lobby.room.code}
            </p>
          </div>

          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#431407' }}>
              <svg className="w-5 h-5" style={{ color: '#F97316' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Jogadores ({lobby.players.length})
            </h2>

            <div className="space-y-3 mb-6">
              {lobby.players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ backgroundColor: '#FFF7ED', border: '1px solid #FDBA74' }}
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white" style={{ backgroundColor: '#F97316' }}>
                    {player.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium" style={{ color: '#431407' }}>{player.name}</p>
                    {player.isHost && (
                      <span className="text-xs font-medium" style={{ color: '#F97316' }}>Anfitrião</span>
                    )}
                  </div>
                  {player.isHost && (
                    <svg className="w-5 h-5" style={{ color: '#F97316' }} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  )}
                </div>
              ))}
            </div>

            {error && (
              <p className="text-sm text-center py-2 px-4 rounded-lg mb-4" style={{ backgroundColor: '#FEE2E2', color: '#EF4444' }}>
                {error}
              </p>
            )}

            {isHost ? (
              <button
                onClick={handleStartGame}
                disabled={isStarting}
                className="w-full py-4 px-6 rounded-xl font-semibold text-lg shadow-md transition-all flex items-center justify-center gap-2"
                style={{
                  backgroundColor: isStarting ? '#FDBA74' : '#F97316',
                  color: isStarting ? '#9A3412' : 'white',
                  cursor: isStarting ? 'not-allowed' : 'pointer',
                }}
              >
                {isStarting ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Iniciando...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Iniciar Jogo
                  </>
                )}
              </button>
            ) : (
              <div className="text-center py-4 rounded-xl" style={{ backgroundColor: '#FFF7ED', border: '1px solid #FDBA74' }}>
                <div className="w-12 h-12 border-4 border-[--color-primary] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p style={{ color: '#9A3412' }}>Aguardando anfitrião iniciar o jogo...</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center mt-6 text-sm" style={{ color: '#9A3412' }}>
          Compartilhe o código <span className="font-mono font-bold">{lobby.room.code}</span> com seus amigos
        </p>
      </div>
    </main>
  );
}
