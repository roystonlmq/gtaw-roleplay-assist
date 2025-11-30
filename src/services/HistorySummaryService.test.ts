// Tests for HistorySummaryService
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as fc from "fast-check";
import { HistorySummaryService } from "./HistorySummaryService";
import { LLMService } from "./LLMService";

describe("HistorySummaryService - Property-Based Tests", () => {
	let service: HistorySummaryService;
	let mockLLMService: LLMService;

	beforeEach(() => {
		mockLLMService = {
			generateCompletion: vi.fn(),
		} as any;
		service = new HistorySummaryService(mockLLMService);
	});

	// Feature: rp-assist-app, Property 22: History summary generation
	it("Property 22: History summary generation - generates summary for any query", () => {
		fc.assert(
			fc.asyncProperty(
				fc.record({
					query: fc.string({ minLength: 5, maxLength: 100 }),
					characterName: fc.string({ minLength: 3, maxLength: 50 }),
					characterBackground: fc.string({ maxLength: 500 }),
					implementationOutput: fc.string({ minLength: 10, maxLength: 500 }),
				}),
				async (params) => {
					// Mock the LLM to return a summary
					const mockSummary = `${params.characterName} recently performed ${params.query}.`;
					vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
						mockSummary,
					);

					const summary = await service.generateSummary(
						params.query,
						params.characterName,
						params.characterBackground,
						params.implementationOutput,
					);

					// Should return a non-empty string
					expect(summary).toBeTruthy();
					expect(typeof summary).toBe("string");
					expect(summary.length).toBeGreaterThan(0);

					// Should have called the LLM service
					expect(mockLLMService.generateCompletion).toHaveBeenCalled();
				},
			),
			{ numRuns: 100 },
		);
	});
});

describe("HistorySummaryService - Unit Tests", () => {
	let service: HistorySummaryService;
	let mockLLMService: LLMService;

	beforeEach(() => {
		mockLLMService = {
			generateCompletion: vi.fn(),
		} as any;
		service = new HistorySummaryService(mockLLMService);
	});

	it("should generate a summary successfully", async () => {
		const mockSummary = "John Doe recently worked as a garbage collector.";
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe(mockSummary);
		expect(mockLLMService.generateCompletion).toHaveBeenCalledWith(
			expect.any(String),
			expect.stringContaining("John Doe"),
			0.5,
		);
	});

	it("should remove surrounding quotes from summary", async () => {
		const mockSummary = '"John Doe recently worked as a garbage collector."';
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe("John Doe recently worked as a garbage collector.");
		expect(summary).not.toContain('"');
	});

	it("should handle single quotes", async () => {
		const mockSummary = "'John Doe recently worked as a garbage collector.'";
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe("John Doe recently worked as a garbage collector.");
		expect(summary).not.toContain("'");
	});

	it("should trim whitespace from summary", async () => {
		const mockSummary = "  John Doe recently worked as a garbage collector.  ";
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe("John Doe recently worked as a garbage collector.");
	});

	it("should return fallback summary on error", async () => {
		vi.mocked(mockLLMService.generateCompletion).mockRejectedValue(
			new Error("LLM error"),
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe(
			"John Doe recently engaged in operating a garbage truck.",
		);
	});

	it("should handle empty character background", async () => {
		const mockSummary = "John Doe recently worked as a garbage collector.";
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		const summary = await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"",
			"Phase 1: Operating the truck...",
		);

		expect(summary).toBe(mockSummary);
		expect(mockLLMService.generateCompletion).toHaveBeenCalled();
	});

	it("should use lower temperature for consistency", async () => {
		const mockSummary = "John Doe recently worked as a garbage collector.";
		vi.mocked(mockLLMService.generateCompletion).mockResolvedValue(
			mockSummary,
		);

		await service.generateSummary(
			"operating a garbage truck",
			"John Doe",
			"A character with back pain",
			"Phase 1: Operating the truck...",
		);

		expect(mockLLMService.generateCompletion).toHaveBeenCalledWith(
			expect.any(String),
			expect.any(String),
			0.5, // Lower temperature
		);
	});
});
