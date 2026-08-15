// Tests for AgentPipelineService

import * as fc from "fast-check";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CharacterProfile, ContextFiles } from "@/types";
import { AgentPipelineService } from "./AgentPipelineService";
import type { LLMService } from "./LLMService";

describe("AgentPipelineService - Property-Based Tests", () => {
	let service: AgentPipelineService;
	let mockLLMService: LLMService;

	beforeEach(() => {
		mockLLMService = {
			generateCompletion: vi.fn(),
			isConfigured: vi.fn().mockReturnValue(true),
		} as any;
		service = new AgentPipelineService(mockLLMService);
	});

	// Feature: rp-assist-app, Property 5: Agent pipeline execution order
	it("Property 5: Agent pipeline execution order - executes Research → Planning → Implementation", async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.record({
					query: fc
						.string({ minLength: 5, maxLength: 100 })
						.filter((s) => s.trim().length > 0),
					characterName: fc
						.string({ minLength: 3, maxLength: 50 })
						.filter((s) => s.trim().length > 0),
					characterBackground: fc.string({ maxLength: 500 }),
				}),
				async (params) => {
					const executionOrder: string[] = [];

					// Mock LLM to track execution order
					vi.mocked(mockLLMService.generateCompletion).mockImplementation(
						async (systemPrompt: string) => {
							if (systemPrompt.includes("research agent")) {
								executionOrder.push("research");
								return "Research results";
							}
							if (systemPrompt.includes("planning agent")) {
								executionOrder.push("planning");
								return "Planning results";
							}
							if (systemPrompt.includes("implementation agent")) {
								executionOrder.push("implementation");
								return "Implementation results";
							}
							return "Unknown";
						},
					);

					const character: CharacterProfile = {
						name: params.characterName,
						background: params.characterBackground,
						autoUpdateHistory: false, // Disable to avoid history summary call
					};

					const contextFiles: ContextFiles = {
						commands: "commands",
						rules: "rules",
						carBrands: "brands",
					};

					await service.processQuery(params.query, character, contextFiles);

					// Verify execution order
					expect(executionOrder).toEqual([
						"research",
						"planning",
						"implementation",
					]);
				},
			),
			{ numRuns: 100 },
		);
	});

	// Feature: rp-assist-app, Property 6: Agent pipeline data flow
	it("Property 6: Agent pipeline data flow - passes query and character context to each agent", async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.record({
					query: fc
						.string({ minLength: 5, maxLength: 100 })
						.filter((s) => s.trim().length > 0),
					characterName: fc
						.string({ minLength: 3, maxLength: 50 })
						.filter((s) => s.trim().length > 0),
					characterBackground: fc.string({ maxLength: 500 }),
				}),
				async (params) => {
					const receivedPrompts: string[] = [];

					vi.mocked(mockLLMService.generateCompletion).mockImplementation(
						async (_systemPrompt: string, userPrompt: string) => {
							receivedPrompts.push(userPrompt);
							return "Agent response";
						},
					);

					const character: CharacterProfile = {
						name: params.characterName,
						background: params.characterBackground,
						autoUpdateHistory: false,
					};

					const contextFiles: ContextFiles = {
						commands: "commands",
						rules: "rules",
						carBrands: "brands",
					};

					await service.processQuery(params.query, character, contextFiles);

					// All prompts should contain the query
					expect(receivedPrompts.length).toBeGreaterThanOrEqual(3);

					// Research agent should receive the query
					expect(receivedPrompts[0]).toContain(params.query.trim());

					// Planning agent should receive character name
					expect(receivedPrompts[1]).toContain(params.characterName.trim());

					// Implementation agent should receive character name
					expect(receivedPrompts[2]).toContain(params.characterName.trim());
				},
			),
			{ numRuns: 100 },
		);
	});

	// Feature: rp-assist-app, Property 12: Planning Agent receives character background
	it("Property 12: Planning Agent receives character background", async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.record({
					query: fc
						.string({ minLength: 5, maxLength: 100 })
						.filter((s) => s.trim().length > 0),
					characterName: fc
						.string({ minLength: 3, maxLength: 50 })
						.filter((s) => s.trim().length > 0),
					characterBackground: fc
						.string({ minLength: 10, maxLength: 500 })
						.filter((s) => s.trim().length > 0),
				}),
				async (params) => {
					let planningPrompt = "";

					vi.mocked(mockLLMService.generateCompletion).mockImplementation(
						async (systemPrompt: string, userPrompt: string) => {
							if (systemPrompt.includes("planning agent")) {
								planningPrompt = userPrompt;
							}
							return "Agent response";
						},
					);

					const character: CharacterProfile = {
						name: params.characterName,
						background: params.characterBackground,
						autoUpdateHistory: false,
					};

					const contextFiles: ContextFiles = {
						commands: "commands",
						rules: "rules",
						carBrands: "brands",
					};

					await service.processQuery(params.query, character, contextFiles);

					// Planning agent should receive the character background
					expect(planningPrompt).toContain(params.characterBackground);
				},
			),
			{ numRuns: 100 },
		);
	});
});

describe("AgentPipelineService - Unit Tests", () => {
	let service: AgentPipelineService;
	let mockLLMService: LLMService;

	beforeEach(() => {
		mockLLMService = {
			generateCompletion: vi.fn(),
			isConfigured: vi.fn().mockReturnValue(true),
		} as any;
		service = new AgentPipelineService(mockLLMService);
	});

	it("should process query successfully", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.research).toBe("Research results");
		expect(result.planning).toBe("Planning results");
		expect(result.implementation).toBe("Implementation results");
		expect(result.formatted).toBe("Implementation results");
	});

	it("should generate history summary when autoUpdateHistory is enabled", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results")
			.mockResolvedValueOnce("History summary");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: true,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.historySummary).toBeTruthy();
		expect(mockLLMService.generateCompletion).toHaveBeenCalledTimes(4);
	});

	it("should not generate history summary when autoUpdateHistory is disabled", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.historySummary).toBeUndefined();
		expect(mockLLMService.generateCompletion).toHaveBeenCalledTimes(3);
	});

	it("should retry Research Agent on failure", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockRejectedValueOnce(new Error("Network error"))
			.mockResolvedValueOnce("Research results after retry")
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.research).toBe("Research results after retry");
	});

	it("should use fallback research on Research Agent failure", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockRejectedValueOnce(new Error("Error 1"))
			.mockRejectedValueOnce(new Error("Error 2"))
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.research).toContain("Research guidance for");
		expect(result.research).toContain("test query");
	});

	it("should use research directly on Planning Agent failure", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockRejectedValueOnce(new Error("Error 1"))
			.mockRejectedValueOnce(new Error("Error 2"))
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		// Planning should fall back to research results
		expect(result.planning).toBe("Research results");
	});

	it("should throw error on Implementation Agent failure", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockResolvedValueOnce("Planning results")
			.mockRejectedValueOnce(new Error("Error 1"))
			.mockRejectedValueOnce(new Error("Error 2"));

		const character: CharacterProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		await expect(
			service.processQuery("test query", character, contextFiles),
		).rejects.toThrow("Implementation Agent failed");
	});

	it("should handle empty character background", async () => {
		vi.mocked(mockLLMService.generateCompletion)
			.mockResolvedValueOnce("Research results")
			.mockResolvedValueOnce("Planning results")
			.mockResolvedValueOnce("Implementation results");

		const character: CharacterProfile = {
			name: "Test Character",
			background: "",
			autoUpdateHistory: false,
		};

		const contextFiles: ContextFiles = {
			commands: "commands",
			rules: "rules",
			carBrands: "brands",
		};

		const result = await service.processQuery(
			"test query",
			character,
			contextFiles,
		);

		expect(result.research).toBe("Research results");
		expect(result.planning).toBe("Planning results");
		expect(result.implementation).toBe("Implementation results");
	});
});
