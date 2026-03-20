'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';

interface Question {
  id: string;
  text: string;
  options: string[];
  timeLimit: number;
}

interface QuestionData {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  sessionStatus: 'lobby' | 'playing' | 'finished';
  hostId: string | null;
  roundLocked: boolean;
  remainingTime: number;
  totalPlayers: number;
  answeredPlayers: number;
}

interface AnswerResult {
  isCorrect: boolean;
  correctIndex: number;
  selectedIndex: number;
  roundLocked: boolean;
}

interface RankingPlayer {
  id: string;
  name: string;
  score: number;
  isHost: boolean;
}

export default function GamePage() {
  const params = useParams();
  const code = params.code as string;

  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null);
  const [ranking, setRanking] = useState<RankingPlayer[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [error, setError] = useState('');

  const hasAnswered = useRef(false);
  const answeredQuestionId = useRef<string | null>(null);
  const isFinished = useRef(false);
  const localTimer = useRef<number | null>(null);
  const [displayTime, setDisplayTime] = useState<number>(0);

  const fetchRanking = useCallback(async () => {
    try {
      const res = await fetch(`/api/game/${code}/ranking`);
      if (!res.ok) return;
      const data = await res.json();
      setRanking(data.players);
    } catch {
      // ignore
    }
  }, [code]);

  const fetchCurrentQuestion = useCallback(async () => {
    try {
      const res = await fetch(`/api/game/${code}/current`);

      if (!res.ok) {
        const data = await res.json();
        if (data.error === 'Session not found' || data.error === 'Game not started') {
          if (!questionData) {
            setError('Aguardando início do jogo...');
          }
        }
        return;
      }

      const data: QuestionData = await res.json();
      const previousQuestionId = answeredQuestionId.current;

      if (data.question.id !== previousQuestionId) {
        setSelectedOption(null);
        setAnswerResult(null);
        setError('');
        hasAnswered.current = false;
        answeredQuestionId.current = data.question.id;
        if (data.remainingTime > 0) {
          setDisplayTime(data.remainingTime);
        }
      }

      setQuestionData(data);

      if (data.roundLocked && data.sessionStatus !== 'finished') {
        setDisplayTime(0);
      } else if (data.remainingTime > 0 && data.remainingTime !== displayTime) {
        setDisplayTime(data.remainingTime);
      }

      if (data.sessionStatus === 'finished') {
        if (!isFinished.current) {
          isFinished.current = true;
          await fetchRanking();
        }
      }
    } catch {
      if (!questionData) {
        setError('Erro ao buscar pergunta');
      }
    } finally {
      setIsLoading(false);
    }
  }, [code, questionData, displayTime, fetchRanking]);

  useEffect(() => {
    fetchCurrentQuestion();
    const interval = setInterval(fetchCurrentQuestion, 2000);
    return () => {
      clearInterval(interval);
      if (localTimer.current) {
        clearInterval(localTimer.current);
      }
    };
  }, [code, fetchCurrentQuestion]);

  useEffect(() => {
    if (questionData && !questionData.roundLocked && questionData.remainingTime > 0) {
      if (localTimer.current) {
        clearInterval(localTimer.current);
      }
      setDisplayTime(questionData.remainingTime);
      localTimer.current = window.setInterval(() => {
        setDisplayTime((prev) => {
          if (prev <= 1) {
            if (localTimer.current) {
              clearInterval(localTimer.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (localTimer.current) {
        clearInterval(localTimer.current);
      }
    };
  }, [questionData?.question.id, questionData?.roundLocked]);

  async function handleSubmitAnswer() {
    if (selectedOption === null || !questionData || hasAnswered.current) return;

    const playerId = sessionStorage.getItem('playerId');
    if (!playerId) {
      setError('Player não identificado');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch(`/api/game/${code}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId,
          questionId: questionData.question.id,
          selectedIndex: selectedOption,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao enviar resposta');
        return;
      }

      hasAnswered.current = true;
      setAnswerResult(data);

      if (data.roundLocked) {
        setDisplayTime(0);
      }
    } catch {
      setError('Erro ao enviar resposta');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleNextQuestion() {
    const playerId = sessionStorage.getItem('playerId');
    if (!playerId) {
      setError('Player não identificado');
      return;
    }

    setIsAdvancing(true);
    setError('');

    try {
      const res = await fetch(`/api/game/${code}/next`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-player-id': playerId,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao avançar pergunta');
        return;
      }

      hasAnswered.current = false;
      answeredQuestionId.current = null;
      await fetchCurrentQuestion();
    } catch {
      setError('Erro ao avançar pergunta');
    } finally {
      setIsAdvancing(false);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[--color-primary] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg" style={{ color: '#9A3412' }}>Carregando pergunta...</p>
        </div>
      </main>
    );
  }

  if (error && !questionData) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-[--color-border] p-8 text-center">
          <p className="text-lg font-medium" style={{ color: '#EF4444' }}>{error}</p>
        </div>
      </main>
    );
  }

  if (!questionData) return null;

  const playerId = typeof window !== 'undefined' ? sessionStorage.getItem('playerId') : null;
  const isHost = questionData.hostId === playerId;
  const currentStatus = questionData.sessionStatus;
  const { question, questionIndex, totalQuestions } = questionData;
  const roundLocked = questionData.roundLocked || displayTime === 0 || (answerResult?.roundLocked ?? false);

  if (currentStatus === 'finished' || isFinished.current) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[--color-background] to-orange-100">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-[--color-primary] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold mb-2" style={{ color: '#F97316' }}>Fim de Jogo!</h1>
            <p className="text-base" style={{ color: '#9A3412' }}>Resultados da sala {code}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-[--color-border] p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#431407' }}>
              <svg className="w-5 h-5" style={{ color: '#F97316' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
              Ranking Final
            </h2>

            <div className="space-y-3">
              {ranking && ranking.length > 0 ? ranking.map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center gap-4 p-4 rounded-xl ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-100 to-yellow-50 border-2 border-yellow-400' :
                    index === 1 ? 'bg-gradient-to-r from-gray-100 to-gray-50 border-2 border-gray-300' :
                    index === 2 ? 'bg-gradient-to-r from-orange-100 to-orange-50 border-2 border-orange-400' :
                    'bg-orange-50 border border-[--color-border]/50'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-600' :
                    'bg-[--color-primary]'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold" style={{ color: '#431407' }}>{player.name}</p>
                    {player.isHost && <span className="text-xs" style={{ color: '#F97316' }}>Anfitrião</span>}
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold" style={{ color: '#F97316' }}>{player.score}</p>
                    <p className="text-xs" style={{ color: '#9A3412' }}>pontos</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-4">
                  <div className="w-8 h-8 border-4 border-[--color-primary] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm" style={{ color: '#9A3412' }}>Carregando ranking...</p>
                </div>
              )}
            </div>
          </div>

          <div className="text-center mt-6">
            <a
              href="/"
              className="inline-flex items-center gap-2 font-semibold hover:underline"
              style={{ color: '#F97316' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Voltar ao início
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[--color-background] to-orange-100">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl border border-[--color-border] overflow-hidden">
          <div className="p-4" style={{ backgroundColor: '#F97316' }}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold" style={{ color: '#FFF7ED' }}>Pergunta {questionIndex + 1} de {totalQuestions}</span>
              <span className="text-sm font-semibold font-mono" style={{ color: '#FFF7ED' }}>Sala {code}</span>
            </div>
            <div className="w-full rounded-full h-2 mt-3" style={{ backgroundColor: 'rgba(255,247,237,0.3)' }}>
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%`, backgroundColor: '#FFF7ED' }}
              />
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs" style={{ color: '#FFF7ED' }}>
                {questionData.answeredPlayers}/{questionData.totalPlayers} responderam
              </span>
              <div className={`text-lg font-bold font-mono px-3 py-1 rounded-lg ${
                displayTime <= 5 ? 'bg-red-500 text-white' : 'bg-white/20 text-white'
              }`}>
                {displayTime}s
              </div>
            </div>
          </div>

          <div className="p-8">
            <h1 className="text-2xl font-bold text-center mb-8 leading-relaxed" style={{ color: '#431407' }}>
              {question.text}
            </h1>

            {roundLocked && !answerResult && (
              <div className="mb-6 p-4 rounded-xl text-center" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
                <p className="font-semibold">Tempo esgotado! Aguarde a próxima pergunta.</p>
              </div>
            )}

            <div className="grid gap-4">
              {question.options.map((option, index) => {
                const isCorrect = answerResult && index === answerResult.correctIndex;
                const isWrong = answerResult && index === answerResult.selectedIndex && !answerResult.isCorrect;
                const isSelected = selectedOption === index;

                return (
                  <button
                    key={index}
                    onClick={() => !answerResult && !roundLocked && setSelectedOption(index)}
                    disabled={!!answerResult || roundLocked}
                    className={`
                      w-full p-5 rounded-xl border-2 text-left font-medium transition-all flex items-center gap-4
                      ${isCorrect ? 'bg-green-100 border-green-500' :
                        isWrong ? 'bg-red-100 border-red-500' :
                        isSelected ? 'bg-orange-100 border-[--color-primary]' :
                        'bg-white border-[--color-border] hover:bg-orange-50 hover:border-[--color-primary]/50'}
                      ${!answerResult && !roundLocked && 'cursor-pointer hover:shadow-md'}
                      ${roundLocked && !answerResult && 'opacity-50 cursor-not-allowed'}
                    `}
                  >
                    <span className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0
                      ${isCorrect ? 'bg-green-500 text-white' :
                        isWrong ? 'bg-red-500 text-white' :
                        isSelected ? 'bg-[--color-primary] text-white' :
                        'bg-orange-100 text-[--color-primary]'}
                    `}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1" style={{ color: isCorrect ? '#166534' : isWrong ? '#991B1B' : '#431407' }}>
                      {option}
                    </span>
                    {isCorrect && (
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {isWrong && (
                      <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="text-sm text-center mt-4 py-2 px-4 rounded-lg" style={{ backgroundColor: '#FEE2E2', color: '#EF4444' }}>
                {error}
              </p>
            )}

            {answerResult && (
              <div className={`mt-6 p-4 rounded-xl text-center font-semibold ${
                answerResult.isCorrect ? 'bg-green-100' : 'bg-red-100'
              }`} style={{ color: answerResult.isCorrect ? '#166534' : '#991B1B' }}>
                {answerResult.isCorrect ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Resposta correta! +100 pontos
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Resposta incorreta. Aguarde a próxima pergunta.
                  </span>
                )}
              </div>
            )}

            {!answerResult && !roundLocked && (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null || isSubmitting}
                className="w-full mt-6 py-4 px-6 rounded-xl font-semibold text-lg shadow-md flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed"
                style={{
                  backgroundColor: selectedOption !== null && !isSubmitting ? '#F97316' : '#FDBA74',
                  color: selectedOption !== null && !isSubmitting ? 'white' : '#9A3412',
                  cursor: selectedOption !== null && !isSubmitting ? 'pointer' : 'not-allowed',
                }}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Enviando...
                  </>
                ) : (
                  'Enviar Resposta'
                )}
              </button>
            )}

            {roundLocked && !answerResult && (
              <div className="w-full mt-6 py-4 px-6 rounded-xl font-semibold text-lg text-center" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
                Aguardando host avançar...
              </div>
            )}

            {isHost && roundLocked && !answerResult && (
              <button
                onClick={handleNextQuestion}
                disabled={isAdvancing}
                className="w-full mt-4 py-4 px-6 rounded-xl font-semibold text-lg shadow-md flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed"
                style={{
                  backgroundColor: !isAdvancing ? '#F97316' : '#FDBA74',
                  color: !isAdvancing ? 'white' : '#9A3412',
                  cursor: !isAdvancing ? 'pointer' : 'not-allowed',
                }}
              >
                {isAdvancing ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Avançando...
                  </>
                ) : (
                  <>
                    Próxima Pergunta
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </>
                )}
              </button>
            )}

            {!isHost && !roundLocked && !answerResult && (
              <p className="text-center mt-4 text-sm" style={{ color: '#9A3412' }}>
                Aguardando...
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
