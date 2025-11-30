/**
 * Error handling utilities for user-friendly error messages
 */

export enum ErrorType {
	NETWORK = 'NETWORK',
	API_KEY = 'API_KEY',
	RATE_LIMIT = 'RATE_LIMIT',
	STORAGE = 'STORAGE',
	VALIDATION = 'VALIDATION',
	UNKNOWN = 'UNKNOWN',
}

export interface ErrorInfo {
	type: ErrorType
	message: string
	userMessage: string
	canRetry: boolean
}

/**
 * Categorizes and formats errors for user display
 */
export function handleError(error: unknown): ErrorInfo {
	// Network errors
	if (error instanceof TypeError && error.message.includes('fetch')) {
		return {
			type: ErrorType.NETWORK,
			message: error.message,
			userMessage:
				'Unable to connect to the server. Please check your internet connection and try again.',
			canRetry: true,
		}
	}

	// API key errors
	if (
		error instanceof Error &&
		(error.message.includes('API key') ||
			error.message.includes('not configured'))
	) {
		return {
			type: ErrorType.API_KEY,
			message: error.message,
			userMessage:
				'API key not configured. Please set up your Gemini API key in the .env file.',
			canRetry: false,
		}
	}

	// Storage errors (localStorage quota) - check before rate limit
	if (
		error instanceof Error &&
		(error.message.includes('storage') ||
			error.message.includes('localStorage') ||
			error.message.toLowerCase().includes('quota exceeded'))
	) {
		return {
			type: ErrorType.STORAGE,
			message: error.message,
			userMessage:
				'Storage limit reached. Please clear your browser data or delete old messages.',
			canRetry: false,
		}
	}

	// Rate limit errors
	if (
		error instanceof Error &&
		(error.message.includes('rate limit') || error.message.includes('429'))
	) {
		return {
			type: ErrorType.RATE_LIMIT,
			message: error.message,
			userMessage:
				'API rate limit exceeded. Please wait a moment and try again.',
			canRetry: true,
		}
	}

	// Validation errors
	if (error instanceof Error && error.message.includes('validation')) {
		return {
			type: ErrorType.VALIDATION,
			message: error.message,
			userMessage: error.message,
			canRetry: false,
		}
	}

	// Unknown errors
	return {
		type: ErrorType.UNKNOWN,
		message: error instanceof Error ? error.message : String(error),
		userMessage:
			'An unexpected error occurred. Please try again or refresh the page.',
		canRetry: true,
	}
}

/**
 * Formats error for display in chat interface
 */
export function formatErrorForChat(error: unknown): string {
	const errorInfo = handleError(error)

	let message = `**Error:** ${errorInfo.userMessage}`

	if (errorInfo.canRetry) {
		message += '\n\n💡 *You can try submitting your request again.*'
	}

	if (errorInfo.type === ErrorType.API_KEY) {
		message +=
			'\n\n📝 *See the console for setup instructions or check the README.md file.*'
	}

	return message
}

/**
 * Logs error details to console for debugging
 */
export function logError(error: unknown, context?: string): void {
	const errorInfo = handleError(error)

	console.error('Error occurred:', {
		context,
		type: errorInfo.type,
		message: errorInfo.message,
		timestamp: new Date().toISOString(),
	})

	if (errorInfo.type === ErrorType.API_KEY) {
		console.info(
			'\n⚠️ API Key Configuration Required\n\n' +
				'To use RP Assist, you need to configure your Google Gemini API key:\n\n' +
				'1. Get your API key from: https://makersuite.google.com/app/apikey\n' +
				'2. Create a .env file in the project root (copy from .env.example)\n' +
				'3. Add your API key: VITE_GEMINI_API_KEY=your_api_key_here\n' +
				'4. Restart the development server\n',
		)
	}
}
