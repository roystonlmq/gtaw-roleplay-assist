// Service for handling LLM API calls to Google Gemini
import { GoogleGenerativeAI } from "@google/generative-ai";

export class LLMService {
	private genAI: GoogleGenerativeAI | null = null;
	private apiKey: string | null = null;

	constructor(apiKey?: string) {
		this.apiKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY || null;

		if (this.apiKey) {
			this.genAI = new GoogleGenerativeAI(this.apiKey);
		}
	}

	/**
	 * Check if the service is properly configured
	 */
	isConfigured(): boolean {
		return this.genAI !== null && this.apiKey !== null;
	}

	/**
	 * Generate a completion from the LLM
	 * @param systemPrompt - System instructions for the model
	 * @param userPrompt - User's input/query
	 * @param temperature - Controls randomness (0-1, default 0.7)
	 * @returns Generated text response
	 */
	async generateCompletion(
		systemPrompt: string,
		userPrompt: string,
		temperature = 0.7,
	): Promise<string> {
		if (!this.isConfigured()) {
			throw new Error(
				"LLM Service not configured. Please set VITE_GEMINI_API_KEY environment variable.",
			);
		}

		const model = this.genAI!.getGenerativeModel({
			model: "gemini-1.5-flash",
			systemInstruction: systemPrompt,
		});

		let lastError: Error | null = null;
		const maxRetries = 2;

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				// Set timeout for the request
				const timeoutMs = 30000; // 30 seconds
				const timeoutPromise = new Promise<never>((_, reject) => {
					setTimeout(
						() => reject(new Error("Request timeout after 30 seconds")),
						timeoutMs,
					);
				});

				const generationPromise = model.generateContent({
					contents: [{ role: "user", parts: [{ text: userPrompt }] }],
					generationConfig: {
						temperature,
						maxOutputTokens: 2048,
					},
				});

				const result = await Promise.race([generationPromise, timeoutPromise]);
				const response = result.response;
				const text = response.text();

				if (!text || text.trim().length === 0) {
					throw new Error("Empty response from LLM");
				}

				return text;
			} catch (error) {
				lastError = error as Error;

				// Check for rate limiting (429)
				if (
					error instanceof Error &&
					error.message.includes("429")
				) {
					// Exponential backoff: 1s, 2s, 4s
					const backoffMs = Math.pow(2, attempt) * 1000;
					console.warn(
						`Rate limited. Retrying in ${backoffMs}ms... (attempt ${attempt + 1}/${maxRetries})`,
					);
					await new Promise((resolve) => setTimeout(resolve, backoffMs));
					continue;
				}

				// Check for timeout
				if (
					error instanceof Error &&
					error.message.includes("timeout")
				) {
					console.warn(
						`Request timeout. Retrying... (attempt ${attempt + 1}/${maxRetries})`,
					);
					continue;
				}

				// Check for network errors
				if (
					error instanceof Error &&
					(error.message.includes("network") ||
						error.message.includes("fetch"))
				) {
					console.warn(
						`Network error. Retrying... (attempt ${attempt + 1}/${maxRetries})`,
					);
					await new Promise((resolve) => setTimeout(resolve, 1000));
					continue;
				}

				// Check for authentication errors (don't retry)
				if (
					error instanceof Error &&
					(error.message.includes("API key") ||
						error.message.includes("401") ||
						error.message.includes("403"))
				) {
					throw new Error(
						"Authentication failed. Please check your API key configuration.",
					);
				}

				// For other errors, retry once more
				if (attempt < maxRetries - 1) {
					console.warn(
						`Error generating completion. Retrying... (attempt ${attempt + 1}/${maxRetries})`,
					);
					await new Promise((resolve) => setTimeout(resolve, 1000));
					continue;
				}
			}
		}

		// If we've exhausted all retries, throw the last error
		throw new Error(
			`Failed to generate completion after ${maxRetries} attempts: ${lastError?.message}`,
		);
	}

	/**
	 * Validate that the API key is working
	 */
	async validateApiKey(): Promise<boolean> {
		if (!this.isConfigured()) {
			return false;
		}

		try {
			await this.generateCompletion(
				"You are a test assistant.",
				"Say 'OK' if you can read this.",
				0.1,
			);
			return true;
		} catch (error) {
			console.error("API key validation failed:", error);
			return false;
		}
	}
}

// Singleton instance
let llmServiceInstance: LLMService | null = null;

/**
 * Get the singleton LLM service instance
 */
export function getLLMService(): LLMService {
	if (!llmServiceInstance) {
		llmServiceInstance = new LLMService();
	}
	return llmServiceInstance;
}
