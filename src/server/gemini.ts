import { GoogleGenerativeAI } from "@google/generative-ai";
import { createServerFn } from "@tanstack/react-start";

interface CompletionRequest {
	systemPrompt: string;
	userPrompt: string;
	temperature: number;
}

export const generateCompletionOnServer = createServerFn({ method: "POST" })
	.inputValidator((input: CompletionRequest) => input)
	.handler(async ({ data }) => {
		const apiKey = process.env.GEMINI_API_KEY;
		if (!apiKey) {
			throw new Error("Gemini is not configured on the server.");
		}

		const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
			model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
			systemInstruction: data.systemPrompt,
		});

		const result = await model.generateContent({
			contents: [{ role: "user", parts: [{ text: data.userPrompt }] }],
			generationConfig: {
				temperature: data.temperature,
				maxOutputTokens: 2048,
			},
		});
		const text = result.response.text();

		if (!text?.trim()) {
			throw new Error("Empty response from Gemini.");
		}

		return { text };
	});
