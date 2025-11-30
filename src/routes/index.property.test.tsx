import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import * as fc from 'fast-check'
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

describe('UI Property Tests', () => {
	beforeEach(() => {
		localStorage.clear()
		;(global.fetch as any).mockResolvedValue({
			ok: true,
			text: async () => '',
		})
		vi.spyOn(LLMService.prototype, 'generateCompletion').mockResolvedValue(
			'Test response',
		)
	})

	/**
	 * **Feature: rp-assist-app, Property 20: Clickable element interactions**
	 * **Validates: Requirements 10.3**
	 *
	 * Property: For any clickable element (buttons, links), it should have cursor-pointer class or be an anchor/button element
	 */
	it('clickable elements have cursor pointer or are interactive elements', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('Submit', 'GTA:World server rules'),
				(elementText) => {
					render(<App />)

					const element = screen.getByText(elementText)

					// Check if element has cursor-pointer class, is a button, or is an anchor
					const hasCursorPointer =
						element.className.includes('cursor-pointer') ||
						element.closest('.cursor-pointer') !== null ||
						element.tagName === 'BUTTON' ||
						element.tagName === 'A'

					cleanup()
					return hasCursorPointer
				},
			),
			{ numRuns: 100 },
		)
	})

	/**
	 * **Feature: rp-assist-app, Property 21: Button visual feedback**
	 * **Validates: Requirements 10.4**
	 *
	 * Property: For any button, it should have hover effects (shadow or scale)
	 */
	it('submit button has hover effects', () => {
		render(<App />)

		const submitButton = screen.getByText('Submit')

		// Check for hover effects
		const hasHoverShadow = submitButton.className.includes('hover:shadow')
		const hasHoverScale = submitButton.className.includes('hover:scale')

		expect(hasHoverShadow || hasHoverScale).toBe(true)
	})

	/**
	 * Property: For any button, it should have shadow styling
	 */
	it('submit button has shadow', () => {
		render(<App />)

		const submitButton = screen.getByText('Submit')

		expect(submitButton.className).toContain('shadow')
	})

	/**
	 * Property: For any input field, typing should update the value
	 */
	it('input fields accept text input', () => {
		fc.assert(
			fc.property(fc.string({ minLength: 1, maxLength: 100 }), (inputText) => {
				render(<App />)

				const input = screen.getByPlaceholderText(
					/what would you like to roleplay/i,
				) as HTMLInputElement

				fireEvent.change(input, { target: { value: inputText } })

				const result = input.value === inputText
				cleanup()
				return result
			}),
			{ numRuns: 100 },
		)
	})

	/**
	 * Property: For any button with disabled state, it should have disabled styling
	 */
	it('disabled button has disabled styling', () => {
		render(<App />)

		const submitButton = screen.getByText('Submit')

		// Button should be disabled when input is empty
		expect(submitButton).toBeDisabled()
		expect(submitButton.className).toContain('disabled:opacity')
		expect(submitButton.className).toContain('disabled:cursor-not-allowed')
	})
})
