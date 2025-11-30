// Service for orchestrating the three-agent workflow
import type { CharacterProfile, AgentResponse, ContextFiles } from "@/types";
import { LLMService } from "./LLMService";
import { HistorySummaryService } from "./HistorySummaryService";
import {
	RESEARCH_AGENT_SYSTEM_PROMPT,
	PLANNING_AGENT_SYSTEM_PROMPT,
	IMPLEMENTATION_AGENT_SYSTEM_PROMPT,
	generateResearchPrompt,
	generatePlanningPrompt,
	generateImplementationPrompt,
} from "./prompts";

export class AgentPipelineService {
	private llmService: LLMService;
	private historySummaryService: HistorySummaryService;

	constructor(llmService: LLMService) {
		this.llmService = llmService;
		this.historySummaryService = new HistorySummaryService(llmService);
	}

	/**
	 * Process a user query through the agent pipeline
	 * @param query - User's roleplay query
	 * @param character - Character profile
	 * @param contextFiles - GTA:W context files
	 * @returns Agent response with all stages and formatted output
	 */
	async processQuery(
		query: string,
		character: CharacterProfile,
		contextFiles: ContextFiles,
	): Promise<AgentResponse> {
		try {
			// Stage 1: Research Agent
			console.log("Starting Research Agent...");
			const research = await this.executeResearchAgent(query);

			// Stage 2: Planning Agent
			console.log("Starting Planning Agent...");
			const planning = await this.executePlanningAgent(
				character.name,
				character.background,
				research,
			);

			// Stage 3: Implementation Agent
			console.log("Starting Implementation Agent...");
			const implementation = await this.executeImplementationAgent(
				character.name,
				planning,
				contextFiles,
			);

			// Generate history summary if enabled
			let historySummary: string | undefined;
			if (character.autoUpdateHistory) {
				console.log("Generating history summary...");
				try {
					historySummary = await this.historySummaryService.generateSummary(
						query,
						character.name,
						character.background,
						implementation,
					);
				} catch (error) {
					console.error("Failed to generate history summary:", error);
					// Continue without history summary
				}
			}

			return {
				research,
				planning,
				implementation,
				formatted: implementation, // The implementation output is already formatted
				historySummary,
			};
		} catch (error) {
			console.error("Error in agent pipeline:", error);
			throw new Error(
				`Failed to process query through agent pipeline: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
		}
	}

	/**
	 * Execute the Research Agent
	 */
	private async executeResearchAgent(query: string): Promise<string> {
		const maxRetries = 2;
		let lastError: Error | null = null;

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				const userPrompt = generateResearchPrompt({ query });
				const result = await this.llmService.generateCompletion(
					RESEARCH_AGENT_SYSTEM_PROMPT,
					userPrompt,
					0.7,
				);
				return result;
			} catch (error) {
				lastError = error as Error;
				console.warn(
					`Research Agent failed (attempt ${attempt + 1}/${maxRetries}):`,
					error,
				);

				if (attempt < maxRetries - 1) {
					// Wait before retry
					await new Promise((resolve) => setTimeout(resolve, 1000));
				}
			}
		}

		// If all retries failed, return generic research guidance
		console.error("Research Agent failed after all retries");
		return `Research guidance for: ${query}\n\nPlease conduct your own research on this activity to ensure accurate roleplay. Consider looking up official procedures, equipment used, and common practices related to this activity.`;
	}

	/**
	 * Execute the Planning Agent
	 */
	private async executePlanningAgent(
		characterName: string,
		characterBackground: string,
		researchResults: string,
	): Promise<string> {
		const maxRetries = 2;
		let lastError: Error | null = null;

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				const userPrompt = generatePlanningPrompt({
					characterName,
					characterBackground,
					researchResults,
				});
				const result = await this.llmService.generateCompletion(
					PLANNING_AGENT_SYSTEM_PROMPT,
					userPrompt,
					0.7,
				);
				return result;
			} catch (error) {
				lastError = error as Error;
				console.warn(
					`Planning Agent failed (attempt ${attempt + 1}/${maxRetries}):`,
					error,
				);

				if (attempt < maxRetries - 1) {
					// Wait before retry
					await new Promise((resolve) => setTimeout(resolve, 1000));
				}
			}
		}

		// If all retries failed, skip personalization and use research directly
		console.error("Planning Agent failed after all retries, using research directly");
		return researchResults;
	}

	/**
	 * Execute the Implementation Agent
	 */
	private async executeImplementationAgent(
		characterName: string,
		adaptedResearch: string,
		contextFiles: ContextFiles,
	): Promise<string> {
		const maxRetries = 2;
		let lastError: Error | null = null;

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				const userPrompt = generateImplementationPrompt({
					characterName,
					adaptedResearch,
					commands: contextFiles.commands,
					rules: contextFiles.rules,
					carBrands: contextFiles.carBrands,
				});
				const result = await this.llmService.generateCompletion(
					IMPLEMENTATION_AGENT_SYSTEM_PROMPT,
					userPrompt,
					0.7,
				);
				return result;
			} catch (error) {
				lastError = error as Error;
				console.warn(
					`Implementation Agent failed (attempt ${attempt + 1}/${maxRetries}):`,
					error,
				);

				if (attempt < maxRetries - 1) {
					// Wait before retry
					await new Promise((resolve) => setTimeout(resolve, 1000));
				}
			}
		}

		// If all retries failed, throw error
		throw new Error(
			`Implementation Agent failed after all retries: ${lastError?.message}`,
		);
	}
}
