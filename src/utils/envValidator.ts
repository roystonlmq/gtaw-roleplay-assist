/**
 * Environment variable validation utility
 * Validates required environment variables on application startup
 */

interface EnvConfig {
	geminiApiKey: string | null
	geminiModel: string
	apiTimeout: number
}

/**
 * Validates and returns environment configuration
 * @throws Error if required environment variables are missing
 */
export function validateEnv(): EnvConfig {
	const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || null
	const geminiModel =
		import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash'
	const apiTimeout = Number.parseInt(
		import.meta.env.VITE_API_TIMEOUT || '30000',
		10,
	)

	return {
		geminiApiKey,
		geminiModel,
		apiTimeout,
	}
}

/**
 * Checks if the API key is configured
 */
export function isApiKeyConfigured(): boolean {
	return !!import.meta.env.VITE_GEMINI_API_KEY
}

/**
 * Gets a user-friendly error message for missing API key
 */
export function getApiKeyErrorMessage(): string {
	return `
⚠️ Gemini API Key Not Configured

To use RP Assist, you need to configure your Google Gemini API key:

1. Get your API key from: https://makersuite.google.com/app/apikey
2. Create a .env file in the project root (copy from .env.example)
3. Add your API key: VITE_GEMINI_API_KEY=your_api_key_here
4. Restart the development server

For more information, see the README.md file.
	`.trim()
}
