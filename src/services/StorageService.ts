// Service for managing browser localStorage operations
import type { CharacterProfile, Message } from "@/types";

const STORAGE_KEYS = {
	CHARACTER: "rp-assist-character",
	MESSAGES: "rp-assist-messages",
} as const;

export class StorageService {
	/**
	 * Save character profile to localStorage
	 */
	static saveCharacter(profile: CharacterProfile): void {
		try {
			const serialized = JSON.stringify(profile);
			localStorage.setItem(STORAGE_KEYS.CHARACTER, serialized);
		} catch (error) {
			if (error instanceof DOMException && error.name === "QuotaExceededError") {
				throw new Error(
					"Storage quota exceeded. Please clear some data to continue.",
				);
			}
			throw new Error("Failed to save character profile");
		}
	}

	/**
	 * Load character profile from localStorage
	 * Returns null if no profile exists or if data is invalid
	 */
	static loadCharacter(): CharacterProfile | null {
		try {
			const serialized = localStorage.getItem(STORAGE_KEYS.CHARACTER);
			if (!serialized) {
				return null;
			}

			const profile = JSON.parse(serialized) as CharacterProfile;

			// Validate the loaded data
			if (
				typeof profile.name !== "string" ||
				typeof profile.background !== "string" ||
				typeof profile.autoUpdateHistory !== "boolean"
			) {
				console.warn("Invalid character profile data in localStorage");
				return null;
			}

			return profile;
		} catch (error) {
			console.error("Error loading character profile:", error);
			return null;
		}
	}

	/**
	 * Save messages to localStorage
	 */
	static saveMessages(messages: Message[]): void {
		try {
			// Limit to last 50 messages to manage storage
			const limitedMessages = messages.slice(-50);

			const serialized = JSON.stringify(limitedMessages);
			localStorage.setItem(STORAGE_KEYS.MESSAGES, serialized);
		} catch (error) {
			if (error instanceof DOMException && error.name === "QuotaExceededError") {
				// Try to save with fewer messages
				const reducedMessages = messages.slice(-25);
				try {
					const serialized = JSON.stringify(reducedMessages);
					localStorage.setItem(STORAGE_KEYS.MESSAGES, serialized);
					console.warn("Storage quota exceeded. Saved only last 25 messages.");
				} catch {
					throw new Error(
						"Storage quota exceeded. Please clear message history.",
					);
				}
			} else {
				throw new Error("Failed to save messages");
			}
		}
	}

	/**
	 * Load messages from localStorage
	 * Returns empty array if no messages exist or if data is invalid
	 */
	static loadMessages(): Message[] {
		try {
			const serialized = localStorage.getItem(STORAGE_KEYS.MESSAGES);
			if (!serialized) {
				return [];
			}

			const messages = JSON.parse(serialized) as Message[];

			// Validate the loaded data
			if (!Array.isArray(messages)) {
				console.warn("Invalid messages data in localStorage");
				return [];
			}

			// Convert timestamp strings back to Date objects
			return messages.map((msg) => ({
				...msg,
				timestamp: new Date(msg.timestamp),
			}));
		} catch (error) {
			console.error("Error loading messages:", error);
			return [];
		}
	}

	/**
	 * Clear all stored data
	 */
	static clearAll(): void {
		try {
			localStorage.removeItem(STORAGE_KEYS.CHARACTER);
			localStorage.removeItem(STORAGE_KEYS.MESSAGES);
		} catch (error) {
			console.error("Error clearing storage:", error);
		}
	}

	/**
	 * Clear only message history
	 */
	static clearMessages(): void {
		try {
			localStorage.removeItem(STORAGE_KEYS.MESSAGES);
		} catch (error) {
			console.error("Error clearing messages:", error);
		}
	}
}
