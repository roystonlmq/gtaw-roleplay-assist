import { useState } from 'react'

interface PromptInputProps {
  onSubmit: (query: string) => void
  disabled: boolean
}

export function PromptInput({ onSubmit, disabled }: PromptInputProps) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSubmit(input.trim())
      setInput('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={disabled}
        placeholder="What would you like to roleplay?"
        className="flex-1 px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
      />
      <button
        type="submit"
        disabled={disabled || !input.trim()}
        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all cursor-pointer"
      >
        Submit
      </button>
    </form>
  )
}
