// Core data types for RP Assist application

export interface CharacterProfile {
	name: string; // Character's full name
	background: string; // Character's backstory and attributes
	autoUpdateHistory: boolean; // Whether to auto-append activity summaries (default: true)
}

export interface Message {
	id: string; // Unique identifier (UUID)
	role: "user" | "assistant";
	content: string; // Message text (markdown for assistant)
	timestamp: Date; // When message was created
}

export interface AgentResponse {
	research: string;
	planning: string;
	implementation: string;
	formatted: string;
	historySummary?: string; // Generated summary to append to character history
}

export interface ContextFiles {
	commands: string; // Content of gta-w_cmds_list.md
	rules: string; // Content of gta-w_server_rules.md
	carBrands: string; // Content of gta-w_car_brands.md
}

export interface AgentContext {
	query: string;
	character: CharacterProfile;
	commands: string;
	rules: string;
	carBrands: string;
}

export interface AgentStageResult {
	stage: "research" | "planning" | "implementation";
	output: string;
	timestamp: Date;
}
