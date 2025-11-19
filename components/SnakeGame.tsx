'use client'

import { useState, useEffect, useRef } from 'react'

type Props = {
    payload: {
        duration: number
    }
    onScoreUpdate: (score: number) => void
    disabled: boolean
}

export default function SnakeGame({ payload, onScoreUpdate, disabled }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [score, setScore] = useState(0)
    const [gameOver, setGameOver] = useState(false)
    const [timeLeft, setTimeLeft] = useState(payload.duration)

    // Simple Snake Logic
    // ... (Implementation omitted for brevity, will add a simple placeholder logic)
    // Actually, I should implement a basic playable snake.

    useEffect(() => {
        if (disabled) return

        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const gridSize = 20
        let snake = [{ x: 10, y: 10 }]
        let food = { x: 15, y: 15 }
        let dx = 1
        let dy = 0
        let gameScore = 0

        const handleKey = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowUp': if (dy !== 1) { dx = 0; dy = -1; } break;
                case 'ArrowDown': if (dy !== -1) { dx = 0; dy = 1; } break;
                case 'ArrowLeft': if (dx !== 1) { dx = -1; dy = 0; } break;
                case 'ArrowRight': if (dx !== -1) { dx = 1; dy = 0; } break;
            }
        }

        // Touch controls for mobile
        let touchStartX = 0
        let touchStartY = 0
        const handleTouchStart = (e: TouchEvent) => {
            touchStartX = e.touches[0].clientX
            touchStartY = e.touches[0].clientY
        }
        const handleTouchEnd = (e: TouchEvent) => {
            const touchEndX = e.changedTouches[0].clientX
            const touchEndY = e.changedTouches[0].clientY
            const diffX = touchEndX - touchStartX
            const diffY = touchEndY - touchStartY

            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX > 0 && dx !== -1) { dx = 1; dy = 0 }
                else if (diffX < 0 && dx !== 1) { dx = -1; dy = 0 }
            } else {
                if (diffY > 0 && dy !== -1) { dx = 0; dy = 1 }
                else if (diffY < 0 && dy !== 1) { dx = 0; dy = -1 }
            }
        }

        window.addEventListener('keydown', handleKey)
        window.addEventListener('touchstart', handleTouchStart)
        window.addEventListener('touchend', handleTouchEnd)

        const gameLoop = setInterval(() => {
            if (gameOver) return

            const head = { x: snake[0].x + dx, y: snake[0].y + dy }

            // Wrap around
            if (head.x < 0) head.x = canvas.width / gridSize - 1
            if (head.x >= canvas.width / gridSize) head.x = 0
            if (head.y < 0) head.y = canvas.height / gridSize - 1
            if (head.y >= canvas.height / gridSize) head.y = 0

            // Self collision
            if (snake.some(s => s.x === head.x && s.y === head.y)) {
                // Reset or Game Over? For this quiz, maybe just reset score or stop?
                // Let's just stop for now.
                // setGameOver(true)
                // Actually, let's just respawn snake to keep playing for points
                snake = [{ x: 10, y: 10 }]
                gameScore = Math.max(0, gameScore - 5)
                setScore(gameScore)
                onScoreUpdate(gameScore)
                return
            }

            snake.unshift(head)

            if (head.x === food.x && head.y === food.y) {
                gameScore += 1
                setScore(gameScore)
                onScoreUpdate(gameScore)
                food = {
                    x: Math.floor(Math.random() * (canvas.width / gridSize)),
                    y: Math.floor(Math.random() * (canvas.height / gridSize))
                }
            } else {
                snake.pop()
            }

            // Draw
            ctx.fillStyle = '#222'
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            ctx.fillStyle = 'lime'
            snake.forEach(s => ctx.fillRect(s.x * gridSize, s.y * gridSize, gridSize - 2, gridSize - 2))

            ctx.fillStyle = 'red'
            ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2)

        }, 100)

        return () => {
            clearInterval(gameLoop)
            window.removeEventListener('keydown', handleKey)
            window.removeEventListener('touchstart', handleTouchStart)
            window.removeEventListener('touchend', handleTouchEnd)
        }
    }, [disabled, gameOver])

    // Timer
    useEffect(() => {
        if (timeLeft <= 0) {
            setGameOver(true)
            return
        }
        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000)
        return () => clearInterval(timer)
    }, [timeLeft])

    return (
        <div className="flex flex-col items-center">
            <h2 className="text-xl font-bold mb-2">Snake Game! Collect Food</h2>
            <p className="mb-2">Time Left: {timeLeft}s | Score: {score}</p>
            <canvas
                ref={canvasRef}
                width={300}
                height={300}
                className="border border-gray-300 bg-gray-900 rounded"
            />
            <p className="text-sm text-gray-500 mt-2">Swipe or use Arrow Keys</p>
        </div>
    )
}
