import { generateCompletionOnServer } from "@/server/gemini";

export interface CompletionRequest {
	systemPrompt: string;
	userPrompt: string;
	temperature: number;
}

export type CompletionTransport = (
	request: CompletionRequest,
) => Promise<string>;

const serverTransport: CompletionTransport = async (request) => {
	const result = await generateCompletionOnServer({ data: request });
	return result.text;
};

/**
 * Browser-safe client for the server-side Gemini integration.
 *
 * The API key is read only inside the server function; it is never included in
 * the Vite client bundle. A transport can be injected for deterministic tests.
 */
export class LLMService {
	constructor(
		private readonly transport: CompletionTransport = serverTransport,
	) {}

	isConfigured(): boolean {
		return true;
	}

	async generateCompletion(
		systemPrompt: string,
		userPrompt: string,
		temperature = 0.7,
	): Promise<string> {
		let lastError: Error | null = null;
		const maxRetries = 2;

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				const text = await this.transport({
					systemPrompt,
					userPrompt,
					temperature,
				});

				if (!text || text.trim().length === 0) {
					throw new Error("Empty response from LLM");
				}

				return text;
			} catch (error) {
				lastError = error as Error;

				if (/API key|401|403|not configured/i.test(lastError.message)) {
					throw new Error(
						"Authentication failed. Check the server-side GEMINI_API_KEY configuration.",
					);
				}

				if (attempt < maxRetries - 1) {
					const delayMs = /429/.test(lastError.message) ? 1000 : 250;
					await new Promise((resolve) => setTimeout(resolve, delayMs));
				}
			}
		}

		throw new Error(
			`Failed to generate completion after ${maxRetries} attempts: ${lastError?.message}`,
		);
	}

	async validateApiKey(): Promise<boolean> {
		try {
			await this.generateCompletion(
				"You are a test assistant.",
				"Reply with OK.",
				0.1,
			);
			return true;
		} catch {
			return false;
		}
	}
}

let llmServiceInstance: LLMService | null = null;

export function getLLMService(): LLMService {
	if (!llmServiceInstance) {
		llmServiceInstance = new LLMService();
	}
	return llmServiceInstance;
}
