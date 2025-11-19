'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Game, Player, Question } from '@/types'

export default function ScreenPage() {
    const [gameId, setGameId] = useState('')
    const [connected, setConnected] = useState(false)
    const [game, setGame] = useState<Game | null>(null)
    const [players, setPlayers] = useState<Player[]>([])
    const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
    const [answers, setAnswers] = useState<any[]>([])

    const connectToGame = async () => {
        if (!gameId) return
        const { data } = await supabase.from('games').select('*').eq('id', gameId).single()
        if (data) {
            setGame(data)
            setConnected(true)
            fetchPlayers(gameId)
            if (data.current_question_index >= 0) {
                fetchQuestion(gameId, data.current_question_index)
            }
        }
    }

    const fetchPlayers = async (gId: string) => {
        const { data } = await supabase.from('players').select('*').eq('game_id', gId).order('score', { ascending: false })
        if (data) setPlayers(data as any)
    }

    const fetchQuestion = async (gId: string, index: number) => {
        const { data } = await supabase.from('questions').select('*').eq('game_id', gId).eq('order_index', index).single()
        if (data) {
            setCurrentQuestion(data as any)
            // Reset answers for new question
            setAnswers([])
        }
    }

    useEffect(() => {
        if (!connected || !gameId) return

        // Subscribe to everything
        const channel = supabase
            .channel('screen-channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `id=eq.${gameId}` }, (payload) => {
                setGame(payload.new as Game)
                if (payload.new && (payload.new as Game).current_question_index !== game?.current_question_index) {
                    fetchQuestion(gameId, (payload.new as Game).current_question_index)
                }
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: `game_id=eq.${gameId}` }, () => {
                fetchPlayers(gameId)
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'answers', filter: `game_id=eq.${gameId}` }, (payload) => {
                setAnswers(prev => [...prev, payload.new])
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [connected, gameId, game])

    if (!connected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
                <h1 className="text-4xl font-bold mb-8">Shared View</h1>
                <input
                    type="text"
                    placeholder="Enter Game ID"
                    value={gameId}
                    onChange={e => setGameId(e.target.value)}
                    className="p-4 text-black rounded mb-4 w-96 text-center text-xl"
                />
                <button
                    onClick={connectToGame}
                    className="bg-blue-600 px-8 py-3 rounded font-bold text-xl hover:bg-blue-700"
                >
                    Connect
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 flex flex-col">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-400">Game ID: {gameId}</h1>
                    <div className="text-xl mt-2">
                        Status: <span className="text-green-400">{game?.status}</span>
                    </div>
                </div>
                <div className="bg-gray-800 p-4 rounded-lg min-w-[200px]">
                    <h2 className="text-xl font-bold mb-2 border-b border-gray-700 pb-2">Leaderboard</h2>
                    <ul>
                        {players.map((p, i) => (
                            <li key={p.id} className="flex justify-between py-1">
                                <span>{i + 1}. {p.name}</span>
                                <span className="font-mono text-yellow-400">{p.score}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center">
                {game?.status === 'waiting' && (
                    <div className="text-center animate-bounce">
                        <h2 className="text-6xl font-bold mb-4">Waiting for Players...</h2>
                        <p className="text-2xl text-gray-400">Join at {typeof window !== 'undefined' ? window.location.origin : ''}/play</p>
                    </div>
                )}

                {game?.status === 'active' && currentQuestion && (
                    <div className="w-full max-w-4xl">
                        <div className="bg-white text-black p-8 rounded-xl shadow-2xl mb-8 text-center">
                            <h2 className="text-4xl font-bold mb-4">{currentQuestion.payload.question || "Snake Game Stage!"}</h2>
                            {currentQuestion.type === 'snake' && (
                                <p className="text-2xl">Survive and collect food!</p>
                            )}
                        </div>

                        {currentQuestion.type === 'mcq' && (
                            <div className="grid grid-cols-2 gap-4">
                                {currentQuestion.payload.options.map((opt: string) => {
                                    // Calculate percentage or count
                                    const count = answers.filter(a => a.answer_data === opt).length
                                    return (
                                        <div key={opt} className="bg-gray-800 p-6 rounded-lg border border-gray-700 relative overflow-hidden">
                                            <div
                                                className="absolute left-0 top-0 bottom-0 bg-blue-900 opacity-30 transition-all duration-500"
                                                style={{ width: `${(count / (players.length || 1)) * 100}%` }}
                                            />
                                            <div className="relative z-10 flex justify-between items-center">
                                                <span className="text-2xl font-semibold">{opt}</span>
                                                <span className="text-xl text-gray-400">{count}</span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
