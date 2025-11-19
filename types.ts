export type Game = {
    id: string
    status: 'waiting' | 'active' | 'finished'
    current_question_index: number
    created_at: string
}

export type Player = {
    id: string
    game_id: string
    name: string
    score: number
    created_at: string
}

export type Question = {
    id: string
    game_id: string
    type: 'mcq' | 'snake'
    payload: any
    order_index: number
    created_at: string
}

export type Answer = {
    id: string
    game_id: string
    player_id: string
    question_id: string
    answer_data: any
    is_correct: boolean
    created_at: string
}
