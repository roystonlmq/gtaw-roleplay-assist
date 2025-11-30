// Vitest setup file
import { beforeEach, afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

// Mock localStorage for all tests
const localStorageMock = (() => {
	let store: Record<string, string> = {};

	return {
		getItem: (key: string) => store[key] || null,
		setItem: (key: string, value: string) => {
			store[key] = value;
		},
		removeItem: (key: string) => {
			delete store[key];
		},
		clear: () => {
			store = {};
		},
	};
})();

beforeEach(() => {
	Object.defineProperty(global, "localStorage", {
		value: localStorageMock,
		writable: true,
		configurable: true,
	});
	localStorageMock.clear();
});

afterEach(() => {
	localStorageMock.clear();
});

// Mock scrollIntoView for all tests
Element.prototype.scrollIntoView = () => {};
