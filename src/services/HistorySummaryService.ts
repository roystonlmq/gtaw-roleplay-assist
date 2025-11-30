// Service for generating concise summaries of roleplay activities
import { LLMService } from "./LLMService";
import {
	HISTORY_SUMMARY_AGENT_SYSTEM_PROMPT,
	generateHistorySummaryPrompt,
	type HistorySummaryPromptParams,
} from "./prompts";

export class HistorySummaryService {
	private llmService: LLMService;

	constructor(llmService: LLMService) {
		this.llmService = llmService;
	}

	/**
	 * Generate a concise summary of a roleplay activity
	 * @param query - The user's original query
	 * @param characterName - The character's name
	 * @param characterBackground - The character's current background
	 * @param implementationOutput - The generated roleplay suggestions
	 * @returns A 1-2 sentence summary in past tense
	 */
	async generateSummary(
		query: string,
		characterName: string,
		characterBackground: string,
		implementationOutput: string,
	): Promise<string> {
		try {
			const params: HistorySummaryPromptParams = {
				query,
				characterName,
				characterBackground,
				implementationOutput,
			};

			const userPrompt = generateHistorySummaryPrompt(params);

			const summary = await this.llmService.generateCompletion(
				HISTORY_SUMMARY_AGENT_SYSTEM_PROMPT,
				userPrompt,
				0.5, // Lower temperature for more consistent summaries
			);

			// Clean up the summary (remove quotes if present, trim whitespace)
			let cleanedSummary = summary.trim();

			// Remove surrounding quotes if present
			if (
				(cleanedSummary.startsWith('"') && cleanedSummary.endsWith('"')) ||
				(cleanedSummary.startsWith("'") && cleanedSummary.endsWith("'"))
			) {
				cleanedSummary = cleanedSummary.slice(1, -1);
			}

			return cleanedSummary;
		} catch (error) {
			console.error("Error generating history summary:", error);
			// Return a fallback summary
			return `${characterName} recently engaged in ${query}.`;
		}
	}
}
