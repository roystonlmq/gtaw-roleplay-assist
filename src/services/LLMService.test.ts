// Tests for LLMService
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LLMService } from "./LLMService";

// Mock the Google Generative AI module
vi.mock("@google/generative-ai", () => {
	return {
		GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
			getGenerativeModel: vi.fn().mockReturnValue({
				generateContent: vi.fn(),
			}),
		})),
	};
});

describe("LLMService - Unit Tests", () => {
	let service: LLMService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new LLMService("test-api-key");
	});

	it("should be configured with valid API key", () => {
		expect(service.isConfigured()).toBe(true);
	});

	it("should not be configured without API key", () => {
		const unconfiguredService = new LLMService("");
		expect(unconfiguredService.isConfigured()).toBe(false);
	});

	it("should throw error when generating completion without API key", async () => {
		const unconfiguredService = new LLMService("");

		await expect(
			unconfiguredService.generateCompletion("system", "user"),
		).rejects.toThrow("LLM Service not configured");
	});

	it("should handle authentication errors without retry", async () => {
		const mockGenerateContent = vi.fn().mockRejectedValue(
			new Error("API key invalid - 401"),
		);

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		// Replace the genAI instance
		(service as any).genAI = mockGenAI;

		await expect(
			service.generateCompletion("system", "user"),
		).rejects.toThrow("Authentication failed");

		// Should only try once for auth errors
		expect(mockGenerateContent).toHaveBeenCalledTimes(1);
	});

	it("should retry on network errors", async () => {
		const mockGenerateContent = vi
			.fn()
			.mockRejectedValueOnce(new Error("network error"))
			.mockResolvedValueOnce({
				response: {
					text: () => "Success after retry",
				},
			});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		const result = await service.generateCompletion("system", "user");

		expect(result).toBe("Success after retry");
		expect(mockGenerateContent).toHaveBeenCalledTimes(2);
	});

	it("should retry on timeout errors", async () => {
		const mockGenerateContent = vi
			.fn()
			.mockRejectedValueOnce(new Error("Request timeout after 30 seconds"))
			.mockResolvedValueOnce({
				response: {
					text: () => "Success after timeout retry",
				},
			});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		const result = await service.generateCompletion("system", "user");

		expect(result).toBe("Success after timeout retry");
		expect(mockGenerateContent).toHaveBeenCalledTimes(2);
	});

	it("should handle rate limiting with exponential backoff", async () => {
		const mockGenerateContent = vi
			.fn()
			.mockRejectedValueOnce(new Error("Rate limited - 429"))
			.mockResolvedValueOnce({
				response: {
					text: () => "Success after rate limit",
				},
			});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		const result = await service.generateCompletion("system", "user");

		expect(result).toBe("Success after rate limit");
		expect(mockGenerateContent).toHaveBeenCalledTimes(2);
	});

	it("should throw error after max retries", async () => {
		const mockGenerateContent = vi.fn().mockRejectedValue(
			new Error("Persistent error"),
		);

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		await expect(
			service.generateCompletion("system", "user"),
		).rejects.toThrow("Failed to generate completion after 2 attempts");

		expect(mockGenerateContent).toHaveBeenCalledTimes(2);
	});

	it("should throw error on empty response", async () => {
		const mockGenerateContent = vi.fn().mockResolvedValue({
			response: {
				text: () => "",
			},
		});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		await expect(
			service.generateCompletion("system", "user"),
		).rejects.toThrow("Failed to generate completion");
	});

	it("should successfully generate completion", async () => {
		const mockGenerateContent = vi.fn().mockResolvedValue({
			response: {
				text: () => "Generated response text",
			},
		});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGenAI = {
			getGenerativeModel: vi.fn().mockReturnValue(mockModel),
		};

		(service as any).genAI = mockGenAI;

		const result = await service.generateCompletion(
			"You are a helpful assistant",
			"Hello",
		);

		expect(result).toBe("Generated response text");
		expect(mockGenerateContent).toHaveBeenCalledTimes(1);
	});

	it("should pass correct parameters to model", async () => {
		const mockGenerateContent = vi.fn().mockResolvedValue({
			response: {
				text: () => "Response",
			},
		});

		const mockModel = {
			generateContent: mockGenerateContent,
		};

		const mockGetGenerativeModel = vi.fn().mockReturnValue(mockModel);

		const mockGenAI = {
			getGenerativeModel: mockGetGenerativeModel,
		};

		(service as any).genAI = mockGenAI;

		await service.generateCompletion("System prompt", "User prompt", 0.5);

		// Check that model was created with correct system instruction
		expect(mockGetGenerativeModel).toHaveBeenCalledWith({
			model: "gemini-1.5-flash",
			systemInstruction: "System prompt",
		});

		// Check that generateContent was called with correct parameters
		expect(mockGenerateContent).toHaveBeenCalledWith({
			contents: [{ role: "user", parts: [{ text: "User prompt" }] }],
			generationConfig: {
				temperature: 0.5,
				maxOutputTokens: 2048,
			},
		});
	});
});
