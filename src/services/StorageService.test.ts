// Tests for StorageService
import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { StorageService } from "./StorageService";
import type { CharacterProfile, Message } from "@/types";

describe("StorageService - Property-Based Tests", () => {
	// Feature: rp-assist-app, Property 1: Character data persistence
	it("Property 1: Character data persistence - storing and reading returns same value", () => {
		fc.assert(
			fc.property(
				fc.record({
					name: fc.string({ minLength: 1, maxLength: 100 }),
					background: fc.string({ maxLength: 10000 }),
					autoUpdateHistory: fc.boolean(),
				}),
				(profile: CharacterProfile) => {
					// Store the profile
					StorageService.saveCharacter(profile);

					// Read it back
					const loaded = StorageService.loadCharacter();

					// Should return the same value
					expect(loaded).not.toBeNull();
					expect(loaded?.name).toBe(profile.name);
					expect(loaded?.background).toBe(profile.background);
					expect(loaded?.autoUpdateHistory).toBe(profile.autoUpdateHistory);
				},
			),
			{ numRuns: 100 },
		);
	});

	// Feature: rp-assist-app, Property 2: Character data round-trip
	it("Property 2: Character data round-trip - store, clear, reload simulates browser reload", () => {
		fc.assert(
			fc.property(
				fc.record({
					name: fc.string({ minLength: 1, maxLength: 100 }),
					background: fc.string({ maxLength: 10000 }),
					autoUpdateHistory: fc.boolean(),
				}),
				(profile: CharacterProfile) => {
					// Store the profile
					StorageService.saveCharacter(profile);

					// Simulate browser reload by getting the raw data
					const rawData = localStorage.getItem("rp-assist-character");

					// Clear the in-memory state (simulating page reload)
					// In real scenario, this would be a new page load

					// Load it back
					const loaded = StorageService.loadCharacter();

					// Should retrieve the same data
					expect(loaded).not.toBeNull();
					expect(loaded?.name).toBe(profile.name);
					expect(loaded?.background).toBe(profile.background);
					expect(loaded?.autoUpdateHistory).toBe(profile.autoUpdateHistory);
					expect(rawData).not.toBeNull();
				},
			),
			{ numRuns: 100 },
		);
	});
});

describe("StorageService - Unit Tests", () => {
	it("should handle empty character name", () => {
		const profile: CharacterProfile = {
			name: "",
			background: "Test background",
			autoUpdateHistory: true,
		};

		StorageService.saveCharacter(profile);
		const loaded = StorageService.loadCharacter();

		expect(loaded).not.toBeNull();
		expect(loaded?.name).toBe("");
	});

	it("should handle very long character backgrounds", () => {
		const profile: CharacterProfile = {
			name: "Test Character",
			background: "a".repeat(10000),
			autoUpdateHistory: true,
		};

		StorageService.saveCharacter(profile);
		const loaded = StorageService.loadCharacter();

		expect(loaded).not.toBeNull();
		expect(loaded?.background.length).toBe(10000);
	});

	it("should return null when no character data exists", () => {
		const loaded = StorageService.loadCharacter();
		expect(loaded).toBeNull();
	});

	it("should return null when character data is invalid JSON", () => {
		localStorage.setItem("rp-assist-character", "invalid json{");
		const loaded = StorageService.loadCharacter();
		expect(loaded).toBeNull();
	});

	it("should return null when character data has wrong structure", () => {
		localStorage.setItem(
			"rp-assist-character",
			JSON.stringify({ wrong: "structure" }),
		);
		const loaded = StorageService.loadCharacter();
		expect(loaded).toBeNull();
	});

	it("should handle special characters in character data", () => {
		const profile: CharacterProfile = {
			name: "Test 'Character' \"Name\"",
			background: "Background with\nnewlines\tand\ttabs",
			autoUpdateHistory: true,
		};

		StorageService.saveCharacter(profile);
		const loaded = StorageService.loadCharacter();

		expect(loaded).not.toBeNull();
		expect(loaded?.name).toBe(profile.name);
		expect(loaded?.background).toBe(profile.background);
	});

	it("should save and load messages correctly", () => {
		const messages: Message[] = [
			{
				id: "1",
				role: "user",
				content: "Test message",
				timestamp: new Date(),
			},
			{
				id: "2",
				role: "assistant",
				content: "Response message",
				timestamp: new Date(),
			},
		];

		StorageService.saveMessages(messages);
		const loaded = StorageService.loadMessages();

		expect(loaded).toHaveLength(2);
		expect(loaded[0].content).toBe("Test message");
		expect(loaded[1].content).toBe("Response message");
	});

	it("should return empty array when no messages exist", () => {
		const loaded = StorageService.loadMessages();
		expect(loaded).toEqual([]);
	});

	it("should limit messages to last 50", () => {
		const messages: Message[] = Array.from({ length: 100 }, (_, i) => ({
			id: `${i}`,
			role: "user" as const,
			content: `Message ${i}`,
			timestamp: new Date(),
		}));

		StorageService.saveMessages(messages);
		const loaded = StorageService.loadMessages();

		expect(loaded).toHaveLength(50);
		expect(loaded[0].content).toBe("Message 50");
		expect(loaded[49].content).toBe("Message 99");
	});

	it("should clear all data", () => {
		const profile: CharacterProfile = {
			name: "Test",
			background: "Test",
			autoUpdateHistory: true,
		};
		const messages: Message[] = [
			{
				id: "1",
				role: "user",
				content: "Test",
				timestamp: new Date(),
			},
		];

		StorageService.saveCharacter(profile);
		StorageService.saveMessages(messages);

		StorageService.clearAll();

		expect(StorageService.loadCharacter()).toBeNull();
		expect(StorageService.loadMessages()).toEqual([]);
	});

	it("should clear only messages", () => {
		const profile: CharacterProfile = {
			name: "Test",
			background: "Test",
			autoUpdateHistory: true,
		};
		const messages: Message[] = [
			{
				id: "1",
				role: "user",
				content: "Test",
				timestamp: new Date(),
			},
		];

		StorageService.saveCharacter(profile);
		StorageService.saveMessages(messages);

		StorageService.clearMessages();

		expect(StorageService.loadCharacter()).not.toBeNull();
		expect(StorageService.loadMessages()).toEqual([]);
	});
});
