import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	ErrorType,
	formatErrorForChat,
	handleError,
	logError,
} from "./errorHandler";

describe("Error Handler", () => {
	let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
	let consoleInfoSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		consoleInfoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
	});

	afterEach(() => {
		consoleErrorSpy.mockRestore();
		consoleInfoSpy.mockRestore();
	});

	describe("handleError", () => {
		it("categorizes network errors", () => {
			const error = new TypeError("fetch failed");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.NETWORK);
			expect(result.canRetry).toBe(true);
			expect(result.userMessage).toContain("internet connection");
		});

		it("categorizes API key errors", () => {
			const error = new Error("API key not configured");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.API_KEY);
			expect(result.canRetry).toBe(false);
			expect(result.userMessage).toContain("API key");
		});

		it("categorizes rate limit errors", () => {
			const error = new Error("rate limit exceeded");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.RATE_LIMIT);
			expect(result.canRetry).toBe(true);
			expect(result.userMessage).toContain("rate limit");
		});

		it("categorizes storage errors", () => {
			const error = new Error("localStorage quota exceeded");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.STORAGE);
			expect(result.canRetry).toBe(false);
			expect(result.userMessage).toContain("Storage limit");
		});

		it("categorizes validation errors", () => {
			const error = new Error("validation failed");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.VALIDATION);
			expect(result.canRetry).toBe(false);
		});

		it("handles unknown errors", () => {
			const error = new Error("Something went wrong");
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.UNKNOWN);
			expect(result.canRetry).toBe(true);
			expect(result.userMessage).toContain("unexpected error");
		});

		it("handles non-Error objects", () => {
			const error = "string error";
			const result = handleError(error);

			expect(result.type).toBe(ErrorType.UNKNOWN);
			expect(result.message).toBe("string error");
		});
	});

	describe("formatErrorForChat", () => {
		it("formats network errors with retry hint", () => {
			const error = new TypeError("fetch failed");
			const message = formatErrorForChat(error);

			expect(message).toContain("**Error:**");
			expect(message).toContain("internet connection");
			expect(message).toContain("try submitting your request again");
		});

		it("formats API key errors with setup instructions", () => {
			const error = new Error("API key not configured");
			const message = formatErrorForChat(error);

			expect(message).toContain("**Error:**");
			expect(message).toContain("API key");
			expect(message).toContain("README.md");
		});

		it("formats storage errors without retry hint", () => {
			const error = new Error("localStorage quota exceeded");
			const message = formatErrorForChat(error);

			expect(message).toContain("**Error:**");
			expect(message).toContain("Storage limit");
			expect(message).not.toContain("try submitting your request again");
		});

		it("formats rate limit errors with retry hint", () => {
			const error = new Error("rate limit exceeded");
			const message = formatErrorForChat(error);

			expect(message).toContain("**Error:**");
			expect(message).toContain("rate limit");
			expect(message).toContain("try submitting your request again");
		});
	});

	describe("logError", () => {
		it("logs error details to console", () => {
			const error = new Error("Test error");
			logError(error, "test context");

			expect(consoleErrorSpy).toHaveBeenCalledWith(
				"Error occurred:",
				expect.objectContaining({
					context: "test context",
					type: ErrorType.UNKNOWN,
					message: "Test error",
				}),
			);
		});

		it("logs API key setup instructions for API key errors", () => {
			const error = new Error("API key not configured");
			logError(error);

			expect(consoleErrorSpy).toHaveBeenCalled();
			expect(consoleInfoSpy).toHaveBeenCalledWith(
				expect.stringContaining("API Key Configuration Required"),
			);
			expect(consoleInfoSpy).toHaveBeenCalledWith(
				expect.stringContaining("server-side GEMINI_API_KEY"),
			);
		});

		it("does not log setup instructions for non-API-key errors", () => {
			const error = new Error("Some other error");
			logError(error);

			expect(consoleErrorSpy).toHaveBeenCalled();
			expect(consoleInfoSpy).not.toHaveBeenCalled();
		});
	});
});
