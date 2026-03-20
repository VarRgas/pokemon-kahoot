'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateRoomPage() {
  const router = useRouter();
  const [hostName, setHostName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao criar sala');
        return;
      }

      sessionStorage.setItem('playerId', data.playerId);
      router.push(`/room/${data.roomCode}`);
    } catch {
      setError('Erro ao criar sala');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[--color-background] to-orange-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold mb-2" style={{ color: '#F97316' }}>
            Sagrav Quiz
          </h1>
          <p className="text-lg" style={{ color: '#9A3412' }}>
            Crie uma sala e desafie seus amigos
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[--color-border] p-8">
          <h2 className="text-2xl font-semibold mb-6 text-center" style={{ color: '#431407' }}>
            Criar Nova Sala
          </h2>

          <form onSubmit={handleCreateRoom} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#9A3412' }}>
                Seu nome
              </label>
              <input
                type="text"
                placeholder="Digite seu nome"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border bg-white transition-all focus:outline-none focus:ring-2"
                style={{
                  borderColor: '#FDBA74',
                  color: '#431407',
                  backgroundColor: 'white',
                }}
                required
              />
            </div>

            {error && (
              <p className="text-sm text-center py-2 px-4 rounded-lg" style={{ backgroundColor: '#FEE2E2', color: '#EF4444' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-xl font-semibold text-lg shadow-md transition-all flex items-center justify-center gap-2"
              style={{
                backgroundColor: isLoading ? '#FDBA74' : '#F97316',
                color: isLoading ? '#9A3412' : 'white',
                cursor: isLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Criando...
                </>
              ) : (
                'Criar Sala'
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-6" style={{ color: '#9A3412' }}>
          Já tem uma sala?{' '}
          <a
            href="/join"
            className="font-semibold hover:underline"
            style={{ color: '#F97316' }}
          >
            Entrar em sala existente
          </a>
        </p>
      </div>
    </main>
  );
}
