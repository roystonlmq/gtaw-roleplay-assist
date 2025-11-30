import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StorageService } from '@/services/StorageService'
import { LLMService } from '@/services/LLMService'

// Import the App component directly
const RouteModule = await import('./index')
const Route = RouteModule.Route
const App = Route.options.component as () => JSX.Element

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
	value: {
		randomUUID: () => Math.random().toString(36).substring(2, 15),
	},
})

// Mock fetch for context files
global.fetch = vi.fn()

describe('UI Styling Tests', () => {
	beforeEach(() => {
		// Clear localStorage
		localStorage.clear()

		// Mock fetch to return empty context files
		;(global.fetch as any).mockResolvedValue({
			ok: true,
			text: async () => '',
		})

		// Mock LLMService
		vi.spyOn(LLMService.prototype, 'generateCompletion').mockResolvedValue(
			'Test response',
		)
	})

	/**
	 * **Validates: Requirements 10.2**
	 * Tests that the gradient background is present on the main page
	 */
	it('has gradient background', () => {
		render(<App />)

		// Find the main container with gradient background
		const container = document.querySelector(
			'.bg-gradient-to-br.from-purple-900.via-slate-900.to-pink-900',
		)

		expect(container).toBeInTheDocument()
		expect(container).toHaveClass('min-h-screen')
		expect(container).toHaveClass('bg-gradient-to-br')
		expect(container).toHaveClass('from-purple-900')
		expect(container).toHaveClass('via-slate-900')
		expect(container).toHaveClass('to-pink-900')
	})

	it('has gradient text on title', () => {
		render(<App />)

		const title = screen.getByText('RP Assist')

		expect(title).toHaveClass('bg-gradient-to-r')
		expect(title).toHaveClass('from-purple-400')
		expect(title).toHaveClass('to-pink-400')
		expect(title).toHaveClass('bg-clip-text')
		expect(title).toHaveClass('text-transparent')
	})

	it('has bold typography on title', () => {
		render(<App />)

		const title = screen.getByText('RP Assist')

		expect(title).toHaveClass('text-5xl')
		expect(title).toHaveClass('font-black')
	})

	it('has hover effects on footer link', () => {
		render(<App />)

		const link = screen.getByText('GTA:World server rules')

		expect(link).toHaveClass('hover:text-purple-300')
		expect(link).toHaveClass('transition-colors')
	})
})
