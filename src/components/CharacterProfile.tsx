// Character profile component for managing character information
import { useEffect, useState, useCallback, useRef } from "react";
import type { CharacterProfile as CharacterProfileType } from "@/types";
import { StorageService } from "@/services/StorageService";

interface CharacterProfileProps {
	onCharacterUpdate: (profile: CharacterProfileType) => void;
}

export function CharacterProfile({ onCharacterUpdate }: CharacterProfileProps) {
	const [profile, setProfile] = useState<CharacterProfileType>({
		name: "",
		background: "",
		autoUpdateHistory: true,
	});

	const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

	// Load character data from localStorage on mount
	useEffect(() => {
		const savedProfile = StorageService.loadCharacter();
		if (savedProfile) {
			setProfile(savedProfile);
			onCharacterUpdate(savedProfile);
		}
	}, [onCharacterUpdate]);

	// Debounced save to localStorage
	const debouncedSave = useCallback((updatedProfile: CharacterProfileType) => {
		if (debounceTimerRef.current) {
			clearTimeout(debounceTimerRef.current);
		}

		debounceTimerRef.current = setTimeout(() => {
			StorageService.saveCharacter(updatedProfile);
		}, 500);
	}, []);

	const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const updatedProfile = { ...profile, name: e.target.value };
		setProfile(updatedProfile);
		onCharacterUpdate(updatedProfile);
		debouncedSave(updatedProfile);
	};

	const handleBackgroundChange = (
		e: React.ChangeEvent<HTMLTextAreaElement>,
	) => {
		const updatedProfile = { ...profile, background: e.target.value };
		setProfile(updatedProfile);
		onCharacterUpdate(updatedProfile);
		debouncedSave(updatedProfile);
	};

	const handleAutoUpdateToggle = () => {
		const updatedProfile = {
			...profile,
			autoUpdateHistory: !profile.autoUpdateHistory,
		};
		setProfile(updatedProfile);
		onCharacterUpdate(updatedProfile);
		StorageService.saveCharacter(updatedProfile);
	};

	return (
		<div className="space-y-4 p-6 bg-white/5 rounded-lg backdrop-blur-sm">
			<h2 className="text-2xl font-bold text-white">Character Profile</h2>

			{/* Character Name Input */}
			<div>
				<label
					htmlFor="character-name"
					className="block text-sm font-medium text-white/80 mb-2"
				>
					Character Name
				</label>
				<input
					id="character-name"
					type="text"
					value={profile.name}
					onChange={handleNameChange}
					placeholder="Enter your character's name"
					className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-text"
				/>
			</div>

			{/* Character Background Textarea */}
			<div>
				<label
					htmlFor="character-background"
					className="block text-sm font-medium text-white/80 mb-2"
				>
					Character Background
				</label>
				<textarea
					id="character-background"
					value={profile.background}
					onChange={handleBackgroundChange}
					placeholder="Enter your character's backstory, attributes, and history..."
					rows={6}
					className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none overflow-y-auto cursor-text"
				/>
			</div>

			{/* Auto-Update History Toggle */}
			<div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
				<div className="flex-1">
					<div className="flex items-center gap-2">
						<label
							htmlFor="auto-update-toggle"
							className="text-sm font-medium text-white cursor-pointer"
						>
							Auto-Update History
						</label>
						<div className="group relative">
							<button
								type="button"
								className="text-white/60 hover:text-white/80 transition-colors cursor-help"
								aria-label="Information about auto-update history"
							>
								<svg
									className="w-4 h-4"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Info</title>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</button>
							<div className="absolute left-0 bottom-full mb-2 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
								When enabled, the system automatically adds a brief summary of
								each roleplay activity to your character's background, building
								context over time for more personalized suggestions.
							</div>
						</div>
					</div>
					<p className="text-xs text-white/60 mt-1">
						Automatically append activity summaries to character background
					</p>
				</div>
				<button
					type="button"
					id="auto-update-toggle"
					onClick={handleAutoUpdateToggle}
					className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 cursor-pointer ${
						profile.autoUpdateHistory ? "bg-purple-600" : "bg-white/20"
					}`}
					role="switch"
					aria-checked={profile.autoUpdateHistory}
				>
					<span
						className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
							profile.autoUpdateHistory ? "translate-x-6" : "translate-x-1"
						}`}
					/>
				</button>
			</div>
		</div>
	);
}
