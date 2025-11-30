// Tests for CharacterProfile component
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CharacterProfile } from "./CharacterProfile";
import { StorageService } from "@/services/StorageService";

describe("CharacterProfile Component - Unit Tests", () => {
	let onCharacterUpdate: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		onCharacterUpdate = vi.fn();
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it("should render correctly", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		expect(screen.getByText("Character Profile")).toBeInTheDocument();
		expect(screen.getByLabelText("Character Name")).toBeInTheDocument();
		expect(screen.getByLabelText("Character Background")).toBeInTheDocument();
		expect(screen.getByLabelText("Auto-Update History")).toBeInTheDocument();
	});

	it("should load character data from localStorage on mount", () => {
		const savedProfile = {
			name: "Test Character",
			background: "Test background",
			autoUpdateHistory: true,
		};

		vi.spyOn(StorageService, "loadCharacter").mockReturnValue(savedProfile);

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		expect(screen.getByDisplayValue("Test Character")).toBeInTheDocument();
		expect(screen.getByDisplayValue("Test background")).toBeInTheDocument();
		expect(onCharacterUpdate).toHaveBeenCalledWith(savedProfile);
	});

	it("should display empty initial state when no saved data exists", () => {
		vi.spyOn(StorageService, "loadCharacter").mockReturnValue(null);

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const nameInput = screen.getByLabelText(
			"Character Name",
		) as HTMLInputElement;
		const backgroundInput = screen.getByLabelText(
			"Character Background",
		) as HTMLTextAreaElement;

		expect(nameInput.value).toBe("");
		expect(backgroundInput.value).toBe("");
	});

	it("should auto-save character name with debouncing", async () => {
		const saveSpy = vi.spyOn(StorageService, "saveCharacter");

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const nameInput = screen.getByLabelText("Character Name");

		// Type character name
		fireEvent.change(nameInput, { target: { value: "John Doe" } });

		// Should not save immediately
		expect(saveSpy).not.toHaveBeenCalled();

		// Fast-forward time by 500ms (debounce delay)
		await vi.advanceTimersByTimeAsync(500);

		// Should save after debounce
		expect(saveSpy).toHaveBeenCalledWith({
			name: "John Doe",
			background: "",
			autoUpdateHistory: true,
		});
	});

	it("should auto-save character background with debouncing", async () => {
		const saveSpy = vi.spyOn(StorageService, "saveCharacter");

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const backgroundInput = screen.getByLabelText("Character Background");

		// Type background
		fireEvent.change(backgroundInput, {
			target: { value: "Test background text" },
		});

		// Should not save immediately
		expect(saveSpy).not.toHaveBeenCalled();

		// Fast-forward time by 500ms
		await vi.advanceTimersByTimeAsync(500);

		// Should save after debounce
		expect(saveSpy).toHaveBeenCalledWith({
			name: "",
			background: "Test background text",
			autoUpdateHistory: true,
		});
	});

	it("should call onCharacterUpdate when name changes", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const nameInput = screen.getByLabelText("Character Name");
		fireEvent.change(nameInput, { target: { value: "Jane Doe" } });

		expect(onCharacterUpdate).toHaveBeenCalledWith({
			name: "Jane Doe",
			background: "",
			autoUpdateHistory: true,
		});
	});

	it("should call onCharacterUpdate when background changes", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const backgroundInput = screen.getByLabelText("Character Background");
		fireEvent.change(backgroundInput, {
			target: { value: "New background" },
		});

		expect(onCharacterUpdate).toHaveBeenCalledWith({
			name: "",
			background: "New background",
			autoUpdateHistory: true,
		});
	});

	it("should have auto-update history enabled by default", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const toggle = screen.getByRole("switch");
		expect(toggle).toHaveAttribute("aria-checked", "true");
	});

	it("should toggle auto-update history", () => {
		const saveSpy = vi.spyOn(StorageService, "saveCharacter");

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const toggle = screen.getByRole("switch");

		// Initially enabled
		expect(toggle).toHaveAttribute("aria-checked", "true");

		// Click to disable
		fireEvent.click(toggle);

		expect(toggle).toHaveAttribute("aria-checked", "false");
		expect(onCharacterUpdate).toHaveBeenCalledWith({
			name: "",
			background: "",
			autoUpdateHistory: false,
		});
		expect(saveSpy).toHaveBeenCalledWith({
			name: "",
			background: "",
			autoUpdateHistory: false,
		});

		// Click to enable again
		fireEvent.click(toggle);

		expect(toggle).toHaveAttribute("aria-checked", "true");
		expect(saveSpy).toHaveBeenCalledWith({
			name: "",
			background: "",
			autoUpdateHistory: true,
		});
	});

	it("should display tooltip text", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		// The tooltip text is in the DOM but hidden by CSS
		const tooltip = screen.getByText(/when enabled, the system automatically/i);
		expect(tooltip).toBeInTheDocument();
	});

	it("should have proper accessibility attributes", () => {
		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const nameInput = screen.getByLabelText("Character Name");
		const backgroundInput = screen.getByLabelText("Character Background");
		const toggle = screen.getByRole("switch");

		expect(nameInput).toHaveAttribute("id", "character-name");
		expect(backgroundInput).toHaveAttribute("id", "character-background");
		expect(toggle).toHaveAttribute("id", "auto-update-toggle");
		expect(toggle).toHaveAttribute("role", "switch");
	});

	it("should debounce multiple rapid changes", async () => {
		const saveSpy = vi.spyOn(StorageService, "saveCharacter");

		render(<CharacterProfile onCharacterUpdate={onCharacterUpdate} />);

		const nameInput = screen.getByLabelText("Character Name");

		// Rapid changes
		fireEvent.change(nameInput, { target: { value: "J" } });
		await vi.advanceTimersByTimeAsync(100);
		fireEvent.change(nameInput, { target: { value: "Jo" } });
		await vi.advanceTimersByTimeAsync(100);
		fireEvent.change(nameInput, { target: { value: "John" } });

		// Should not have saved yet
		expect(saveSpy).not.toHaveBeenCalled();

		// Fast-forward past debounce delay
		await vi.advanceTimersByTimeAsync(500);

		// Should only save once with final value
		expect(saveSpy).toHaveBeenCalledTimes(1);
		expect(saveSpy).toHaveBeenCalledWith({
			name: "John",
			background: "",
			autoUpdateHistory: true,
		});
	});
});
