'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Game, Player, Question } from '@/types'

export default function HostPage() {
    const [game, setGame] = useState<Game | null>(null)
    const [players, setPlayers] = useState<Player[]>([])
    const [questions, setQuestions] = useState<Question[]>([])
    const [loading, setLoading] = useState(false)

    const createGame = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('games')
            .insert([{ status: 'waiting', current_question_index: -1 }])
            .select()
            .single()

        if (error) {
            console.error('Error creating game:', error)
        } else {
            setGame(data)
            // Add some default questions for testing
            await addDefaultQuestions(data.id)
        }
        setLoading(false)
    }

    const addDefaultQuestions = async (gameId: string) => {
        const defaultQuestions = [
            {
                game_id: gameId,
                type: 'mcq',
                payload: {
                    question: 'What is the capital of France?',
                    options: ['London', 'Berlin', 'Paris', 'Madrid'],
                    correctAnswer: 'Paris'
                },
                order_index: 0
            },
            {
                game_id: gameId,
                type: 'snake',
                payload: {
                    duration: 30 // seconds
                },
                order_index: 1
            },
            {
                game_id: gameId,
                type: 'mcq',
                payload: {
                    question: 'Which planet is known as the Red Planet?',
                    options: ['Mars', 'Venus', 'Jupiter', 'Saturn'],
                    correctAnswer: 'Mars'
                },
                order_index: 2
            }
        ]

        const { error } = await supabase.from('questions').insert(defaultQuestions)
        if (error) console.error('Error adding questions:', error)
        else fetchQuestions(gameId)
    }

    const fetchQuestions = async (gameId: string) => {
        const { data } = await supabase
            .from('questions')
            .select('*')
            .eq('game_id', gameId)
            .order('order_index', { ascending: true })

        if (data) setQuestions(data as any)
    }

    useEffect(() => {
        if (!game) return

        // Subscribe to players
        const channel = supabase
            .channel('players-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'players', filter: `game_id=eq.${game.id}` },
                (payload) => {
                    console.log('Player change:', payload)
                    fetchPlayers(game.id)
                }
            )
            .subscribe()

        fetchPlayers(game.id)

        return () => {
            supabase.removeChannel(channel)
        }
    }, [game])

    const fetchPlayers = async (gameId: string) => {
        const { data } = await supabase
            .from('players')
            .select('*')
            .eq('game_id', gameId)

        if (data) setPlayers(data as any)
    }

    const startGame = async () => {
        if (!game) return
        await supabase
            .from('games')
            .update({ status: 'active', current_question_index: 0 })
            .eq('id', game.id)

        setGame({ ...game, status: 'active', current_question_index: 0 })
    }

    const nextQuestion = async () => {
        if (!game) return
        const nextIndex = game.current_question_index + 1
        await supabase
            .from('games')
            .update({ current_question_index: nextIndex })
            .eq('id', game.id)

        setGame({ ...game, current_question_index: nextIndex })
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Game Master View</h1>

            {!game ? (
                <button
                    onClick={createGame}
                    disabled={loading}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Creating...' : 'Create New Game'}
                </button>
            ) : (
                <div className="space-y-8">
                    <div className="bg-gray-100 p-6 rounded-lg">
                        <h2 className="text-xl font-semibold mb-2">Game Code / ID</h2>
                        <p className="font-mono text-2xl bg-white p-2 rounded border">{game.id}</p>
                        <div className="mt-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${game.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                Status: {game.status.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-white border p-6 rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold mb-4">Players ({players.length})</h2>
                            <ul className="space-y-2">
                                {players.map(player => (
                                    <li key={player.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                        <span>{player.name}</span>
                                        <span className="font-bold">{player.score} pts</span>
                                    </li>
                                ))}
                                {players.length === 0 && <li className="text-gray-500 italic">Waiting for players...</li>}
                            </ul>
                        </div>

                        <div className="bg-white border p-6 rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold mb-4">Controls</h2>
                            {game.status === 'waiting' ? (
                                <button
                                    onClick={startGame}
                                    className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                >
                                    Start Game
                                </button>
                            ) : (
                                <div className="space-y-4">
                                    <div className="p-4 bg-blue-50 rounded border border-blue-100">
                                        <h3 className="font-medium text-blue-900 mb-1">Current Question ({game.current_question_index + 1}/{questions.length})</h3>
                                        {questions[game.current_question_index] && (
                                            <p className="text-blue-800">{questions[game.current_question_index].type.toUpperCase()}</p>
                                        )}
                                    </div>
                                    <button
                                        onClick={nextQuestion}
                                        className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                    >
                                        Next Question
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
