'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function JoinRoomPage() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/rooms/${roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao entrar na sala');
        return;
      }

      sessionStorage.setItem('playerId', data.playerId);
      router.push(`/room/${roomCode}`);
    } catch {
      setError('Erro ao entrar na sala');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-[--color-primary] mb-2">
            Sagrav Quiz
          </h1>
          <p className="text-[--color-text-muted] text-lg">
            Entre em uma sala e prove que sabe tudo
          </p>
        </div>

        <div className="bg-[--color-surface] rounded-2xl shadow-lg border border-[--color-border] p-8">
          <h2 className="text-2xl font-semibold text-[--color-text-strong] mb-6 text-center">
            Entrar na Sala
          </h2>

          <form onSubmit={handleJoinRoom} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[--color-text-muted] mb-2">
                Seu nome
              </label>
              <input
                type="text"
                placeholder="Digite seu nome"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[--color-border] bg-white text-[--color-text-strong] placeholder:text-[--color-text-muted]/50 focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:border-transparent transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[--color-text-muted] mb-2">
                Código da sala
              </label>
              <input
                type="text"
                placeholder="Ex: ABC123"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-xl border border-[--color-border] bg-white text-[--color-text-strong] placeholder:text-[--color-text-muted]/50 focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:border-transparent transition-all text-center text-2xl font-mono tracking-widest"
                required
              />
            </div>

            {error && (
              <p className="text-[--color-error] text-sm text-center bg-red-50 py-2 px-4 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-[--color-primary] hover:bg-[--color-primary-hover] text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-md hover:shadow-lg"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Entrando...
                </span>
              ) : (
                'Entrar'
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-[--color-text-muted]">
          Quer criar sua própria sala?{' '}
          <a
            href="/"
            className="text-[--color-primary] font-semibold hover:underline"
          >
            Criar nova sala
          </a>
        </p>
      </div>
    </main>
  );
}
