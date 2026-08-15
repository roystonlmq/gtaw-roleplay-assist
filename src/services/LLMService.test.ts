import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CompletionTransport } from "./LLMService";
import { LLMService } from "./LLMService";

describe("LLMService", () => {
	let transport: ReturnType<typeof vi.fn<CompletionTransport>>;
	let service: LLMService;

	beforeEach(() => {
		vi.clearAllMocks();
		transport = vi.fn<CompletionTransport>();
		service = new LLMService(transport);
	});

	it("routes prompts and generation settings through the server transport", async () => {
		transport.mockResolvedValue("Generated response");

		await expect(
			service.generateCompletion("System prompt", "User prompt", 0.5),
		).resolves.toBe("Generated response");

		expect(transport).toHaveBeenCalledWith({
			systemPrompt: "System prompt",
			userPrompt: "User prompt",
			temperature: 0.5,
		});
	});

	it("retries transient failures", async () => {
		transport
			.mockRejectedValueOnce(new Error("network error"))
			.mockResolvedValueOnce("Recovered");

		await expect(service.generateCompletion("system", "user")).resolves.toBe(
			"Recovered",
		);
		expect(transport).toHaveBeenCalledTimes(2);
	});

	it("does not retry authentication failures", async () => {
		transport.mockRejectedValue(new Error("API key invalid - 401"));

		await expect(service.generateCompletion("system", "user")).rejects.toThrow(
			"Authentication failed",
		);
		expect(transport).toHaveBeenCalledTimes(1);
	});

	it("rejects empty model output after retrying", async () => {
		transport.mockResolvedValue("   ");

		await expect(service.generateCompletion("system", "user")).rejects.toThrow(
			"Failed to generate completion after 2 attempts",
		);
		expect(transport).toHaveBeenCalledTimes(2);
	});

	it("reports whether the server-side configuration can answer", async () => {
		transport
			.mockResolvedValueOnce("OK")
			.mockRejectedValueOnce(new Error("401"));

		await expect(service.validateApiKey()).resolves.toBe(true);
		await expect(service.validateApiKey()).resolves.toBe(false);
	});
});
