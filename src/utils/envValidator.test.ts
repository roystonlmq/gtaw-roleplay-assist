import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
	validateEnv,
	isApiKeyConfigured,
	getApiKeyErrorMessage,
} from './envValidator'

describe('Environment Validator', () => {
	beforeEach(() => {
		// Reset environment variables
		vi.stubEnv('VITE_GEMINI_API_KEY', '')
		vi.stubEnv('VITE_GEMINI_MODEL', '')
		vi.stubEnv('VITE_API_TIMEOUT', '')
	})

	describe('validateEnv', () => {
		it('returns default values when env vars are not set', () => {
			const config = validateEnv()

			expect(config.geminiApiKey).toBeNull()
			expect(config.geminiModel).toBe('gemini-1.5-flash')
			expect(config.apiTimeout).toBe(30000)
		})

		it('returns configured values when env vars are set', () => {
			vi.stubEnv('VITE_GEMINI_API_KEY', 'test-api-key')
			vi.stubEnv('VITE_GEMINI_MODEL', 'gemini-pro')
			vi.stubEnv('VITE_API_TIMEOUT', '60000')

			const config = validateEnv()

			expect(config.geminiApiKey).toBe('test-api-key')
			expect(config.geminiModel).toBe('gemini-pro')
			expect(config.apiTimeout).toBe(60000)
		})

		it('handles invalid timeout gracefully', () => {
			vi.stubEnv('VITE_API_TIMEOUT', 'invalid')

			const config = validateEnv()

			expect(Number.isNaN(config.apiTimeout)).toBe(true)
		})
	})

	describe('isApiKeyConfigured', () => {
		it('returns false when API key is not set', () => {
			expect(isApiKeyConfigured()).toBe(false)
		})

		it('returns true when API key is set', () => {
			vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key')

			expect(isApiKeyConfigured()).toBe(true)
		})

		it('returns false when API key is empty string', () => {
			vi.stubEnv('VITE_GEMINI_API_KEY', '')

			expect(isApiKeyConfigured()).toBe(false)
		})
	})

	describe('getApiKeyErrorMessage', () => {
		it('returns a helpful error message', () => {
			const message = getApiKeyErrorMessage()

			expect(message).toContain('Gemini API Key Not Configured')
			expect(message).toContain('https://makersuite.google.com/app/apikey')
			expect(message).toContain('.env')
			expect(message).toContain('VITE_GEMINI_API_KEY')
		})

		it('includes instructions for getting API key', () => {
			const message = getApiKeyErrorMessage()

			expect(message).toContain('Get your API key')
			expect(message).toContain('Create a .env file')
			expect(message).toContain('Restart the development server')
		})
	})
})
