// Utility to analyze character backgrounds for physical limitations and traits

export interface PhysicalLimitation {
	type: string
	description: string
	keywords: string[]
}

export interface CharacterAnalysis {
	hasPhysicalLimitations: boolean
	limitations: PhysicalLimitation[]
	traits: string[]
}

/**
 * Keywords that indicate physical limitations
 */
const LIMITATION_KEYWORDS = {
	pain: ['pain', 'ache', 'hurt', 'sore', 'chronic pain'],
	injury: [
		'injury',
		'injured',
		'wound',
		'wounded',
		'broken',
		'fractured',
		'sprain',
		'torn',
	],
	disability: [
		'disability',
		'disabled',
		'handicap',
		'handicapped',
		'wheelchair',
		'crutches',
		'prosthetic',
		'amputee',
		'blind',
		'deaf',
		'paralyzed',
		'paralysis',
	],
	mobility: [
		'limp',
		'limping',
		'mobility issues',
		'difficulty walking',
		'cannot run',
		'slow movement',
	],
	medical: [
		'arthritis',
		'asthma',
		'heart condition',
		'breathing problems',
		'weak',
		'frail',
		'elderly',
	],
}

/**
 * Extracts physical limitations from character background
 */
export function extractPhysicalLimitations(
	background: string,
): CharacterAnalysis {
	const limitations: PhysicalLimitation[] = []
	const lowerBackground = background.toLowerCase()

	// Check for each type of limitation
	for (const [type, keywords] of Object.entries(LIMITATION_KEYWORDS)) {
		const foundKeywords: string[] = []

		for (const keyword of keywords) {
			if (lowerBackground.includes(keyword.toLowerCase())) {
				foundKeywords.push(keyword)
			}
		}

		if (foundKeywords.length > 0) {
			// Extract context around the keywords
			const description = extractContext(background, foundKeywords[0])

			limitations.push({
				type,
				description,
				keywords: foundKeywords,
			})
		}
	}

	return {
		hasPhysicalLimitations: limitations.length > 0,
		limitations,
		traits: extractTraits(background),
	}
}

/**
 * Extracts context around a keyword
 */
function extractContext(text: string, keyword: string): string {
	const lowerText = text.toLowerCase()
	const lowerKeyword = keyword.toLowerCase()
	const index = lowerText.indexOf(lowerKeyword)

	if (index === -1) return ''

	// Get surrounding context (50 chars before and after)
	const start = Math.max(0, index - 50)
	const end = Math.min(text.length, index + keyword.length + 50)

	let context = text.substring(start, end).trim()

	// Add ellipsis if we cut off text
	if (start > 0) context = '...' + context
	if (end < text.length) context = context + '...'

	return context
}

/**
 * Extracts general character traits
 */
function extractTraits(background: string): string[] {
	const traits: string[] = []
	const lowerBackground = background.toLowerCase()

	// Common trait keywords
	const traitKeywords = [
		'experienced',
		'veteran',
		'skilled',
		'trained',
		'expert',
		'novice',
		'beginner',
		'cautious',
		'reckless',
		'careful',
		'aggressive',
		'friendly',
		'hostile',
	]

	for (const trait of traitKeywords) {
		if (lowerBackground.includes(trait)) {
			traits.push(trait)
		}
	}

	return traits
}

/**
 * Validates that Planning Agent output references physical limitations
 */
export function validateLimitationsIncorporated(
	characterBackground: string,
	planningOutput: string,
): boolean {
	const analysis = extractPhysicalLimitations(characterBackground)

	if (!analysis.hasPhysicalLimitations) {
		// No limitations to check
		return true
	}

	const lowerOutput = planningOutput.toLowerCase()

	// Check if any limitation keywords appear in the output
	for (const limitation of analysis.limitations) {
		const hasReference = limitation.keywords.some((keyword) =>
			lowerOutput.includes(keyword.toLowerCase()),
		)

		if (hasReference) {
			return true
		}
	}

	// Check for general references to limitations
	const generalReferences = [
		'limitation',
		'difficulty',
		'challenge',
		'struggle',
		'accommodate',
		'adapt',
		'consider',
	]

	return generalReferences.some((ref) => lowerOutput.includes(ref))
}

/**
 * Checks if character background is empty or minimal
 */
export function hasMinimalBackground(background: string): boolean {
	const trimmed = background.trim()
	return trimmed.length === 0 || trimmed.length < 20
}

/**
 * Generates suggestions for Planning Agent based on character analysis
 */
export function generatePlanningGuidance(
	analysis: CharacterAnalysis,
): string {
	if (!analysis.hasPhysicalLimitations) {
		return 'No specific physical limitations detected. Generate generic suggestions based on research.'
	}

	let guidance = 'Consider the following physical limitations:\n'

	for (const limitation of analysis.limitations) {
		guidance += `- ${limitation.type}: ${limitation.description}\n`
	}

	guidance +=
		'\nEnsure suggestions accommodate these limitations and reference them in the output.'

	return guidance
}
