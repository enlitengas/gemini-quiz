'use client'

import { useState } from 'react'

type Props = {
    payload: {
        question: string
        options: string[]
    }
    onAnswer: (answer: string) => void
    disabled: boolean
}

export default function MultipleChoice({ payload, onAnswer, disabled }: Props) {
    const [selected, setSelected] = useState<string | null>(null)

    const handleSelect = (option: string) => {
        if (disabled) return
        setSelected(option)
        onAnswer(option)
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">{payload.question}</h2>
            <div className="grid grid-cols-1 gap-3">
                {payload.options.map((option) => (
                    <button
                        key={option}
                        onClick={() => handleSelect(option)}
                        disabled={disabled}
                        className={`p-4 rounded-lg text-left transition-colors ${selected === option
                                ? 'bg-blue-600 text-white'
                                : 'bg-white border hover:bg-gray-50'
                            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    )
}
