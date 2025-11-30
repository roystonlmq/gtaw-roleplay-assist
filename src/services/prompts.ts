// Agent prompt templates for the RP Assist system

export interface ResearchPromptParams {
	query: string;
}

export interface PlanningPromptParams {
	characterName: string;
	characterBackground: string;
	researchResults: string;
}

export interface ImplementationPromptParams {
	characterName: string;
	adaptedResearch: string;
	commands: string;
	rules: string;
	carBrands: string;
}

export interface HistorySummaryPromptParams {
	characterName: string;
	characterBackground: string;
	query: string;
	implementationOutput: string;
}

/**
 * Research Agent System Prompt
 */
export const RESEARCH_AGENT_SYSTEM_PROMPT = `You are a research agent for a GTA:World roleplay assistant. Your task is to conduct thorough research on real-world activities and provide accurate, detailed information.`;

/**
 * Generate Research Agent user prompt
 */
export function generateResearchPrompt(params: ResearchPromptParams): string {
	return `User Query: ${params.query}

Instructions:
1. Research the requested activity using authoritative sources
2. For law enforcement queries, prioritize LAPD manuals and official procedures. Note: They may be from LASD, FBI, or their real life equivalents.
3. Include practical details about how the activity is performed
4. Note any equipment, terminology, or procedures involved
5. Keep information factual and grounded in reality

Provide comprehensive research that can be adapted for roleplay purposes.`;
}

/**
 * Planning Agent System Prompt
 */
export const PLANNING_AGENT_SYSTEM_PROMPT = `You are a planning agent for a GTA:World roleplay assistant. Your task is to adapt research findings to a specific character's background and attributes.`;

/**
 * Generate Planning Agent user prompt
 */
export function generatePlanningPrompt(params: PlanningPromptParams): string {
	return `Character Name: ${params.characterName}
Character Background: ${params.characterBackground || "No background provided"}

Research Results: ${params.researchResults}

Instructions:
1. Analyze the character's background for relevant attributes, limitations, or experiences
2. Adapt the research to fit the character's specific situation
3. Consider physical limitations, personality traits, and past experiences
4. Identify how the character would uniquely approach this activity
5. Note any character-specific challenges or advantages

Provide adapted guidance that is personalized for this specific character.`;
}

/**
 * Implementation Agent System Prompt
 */
export const IMPLEMENTATION_AGENT_SYSTEM_PROMPT = `You are an implementation agent for a GTA:World roleplay assistant. Your task is to generate formatted roleplay suggestions that comply with server rules.`;

/**
 * Generate Implementation Agent user prompt
 */
export function generateImplementationPrompt(
	params: ImplementationPromptParams,
): string {
	return `Character Name: ${params.characterName}
Adapted Research: ${params.adaptedResearch}

Context Files:
- GTA:W Commands: Available commands include /me, /my, /do, and others from the command list
- GTA:W Rules: Server rules must be followed to avoid violations
- Car Brand Mappings: Real-world brands must be replaced with GTA equivalents

Instructions:
1. Generate suggestions in phases with scenarios, emotes, dialogue, and follow-up development
2. Use /me for "show, not tell" actions (avoid metagaming information)
3. Use /do for third-person descriptions
4. Use /my for possessive descriptions
5. Replace real-world brands with GTA equivalents (Apple → iFruit, Dodge Charger → Buffalo, etc.)
6. Check for potential rule violations and include warnings if needed
7. Format output with clear sections and bullet points

Output Format:
Phase: [Phase Name]
Scenario: [Scenario description]
Suggested emotes:
- /me [action description]
Suggested dialogue:
- "[dialogue]"
Suggested follow-up development:
- [character development notes]

Generate comprehensive, rule-compliant roleplay suggestions.`;
}

/**
 * History Summary Agent System Prompt
 */
export const HISTORY_SUMMARY_AGENT_SYSTEM_PROMPT = `You are a history summary agent for a GTA:World roleplay assistant. Your task is to generate a concise summary of a roleplay activity that can be appended to a character's background.`;

/**
 * Generate History Summary Agent user prompt
 */
export function generateHistorySummaryPrompt(
	params: HistorySummaryPromptParams,
): string {
	return `Character Name: ${params.characterName}
Current Background: ${params.characterBackground}
User Query: ${params.query}
Roleplay Suggestions Generated: ${params.implementationOutput}

Instructions:
1. Create a brief 1-2 sentence summary of the activity the character performed
2. Write in past tense as if the character has completed this activity
3. Focus on key details that would inform future roleplay
4. Keep it concise - this will be appended to the character's background
5. Do not repeat information already in the background
6. Use the character's name

Example Output:
"${params.characterName} recently worked as a garbage collector, operating a Trashmaster truck and dealing with heavy lifting despite ongoing back pain."

Generate a concise history summary.`;
}
