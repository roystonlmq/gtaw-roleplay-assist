// Utility to load context files for agent pipeline
import type { ContextFiles } from "@/types";

/**
 * Loads GTA:W context files from the project root
 * These files provide reference information for the agent pipeline
 */
export async function loadContextFiles(): Promise<ContextFiles> {
	try {
		// In production, these files should be bundled or fetched from a CDN
		// For now, we'll use fetch to load them from the public directory
		const [commandsRes, rulesRes, carBrandsRes] = await Promise.all([
			fetch("/gta-w_cmds_list.md"),
			fetch("/gta-w_server_rules.md"),
			fetch("/gta-w_car_brands.md"),
		]);

		if (!commandsRes.ok || !rulesRes.ok || !carBrandsRes.ok) {
			throw new Error("Failed to load one or more context files");
		}

		const [commands, rules, carBrands] = await Promise.all([
			commandsRes.text(),
			rulesRes.text(),
			carBrandsRes.text(),
		]);

		return {
			commands,
			rules,
			carBrands,
		};
	} catch (error) {
		console.error("Error loading context files:", error);
		throw new Error(
			"Failed to load GTA:W context files. Please ensure the files are available.",
		);
	}
}

/**
 * Cache for context files to avoid repeated loading
 */
let contextFilesCache: ContextFiles | null = null;

/**
 * Loads context files with caching
 * Subsequent calls will return the cached version
 */
export async function loadContextFilesWithCache(): Promise<ContextFiles> {
	if (contextFilesCache) {
		return contextFilesCache;
	}

	contextFilesCache = await loadContextFiles();
	return contextFilesCache;
}
