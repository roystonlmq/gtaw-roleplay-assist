// Utility to detect potential rule violations in queries

export interface RuleViolation {
	rule: string
	description: string
	guidance: string
}

export interface RuleValidationResult {
	hasViolations: boolean
	violations: RuleViolation[]
}

/**
 * Common rule violation keywords and patterns
 */
const RULE_PATTERNS = [
	{
		keywords: ['powergaming', 'powergame', 'force actions', 'force'],
		rule: '2) Powergaming',
		description:
			'Forcing actions upon another player or performing impossible actions',
		guidance:
			'Use /me to describe your attempt, allow the other player to respond. Do not force outcomes.',
	},
	{
		keywords: ['metagaming', 'metagame', 'ooc information', 'ooc'],
		rule: '3) Metagaming',
		description: 'Using out-of-character information in roleplay',
		guidance:
			'Only use information your character would realistically know. Do not use OOC communication for IC advantage.',
	},
	{
		keywords: ['rdm', 'random', 'kill', 'shoot without reason'],
		rule: '4) Deathmatching',
		description: 'Attacking another player without proper roleplay reason',
		guidance:
			'Ensure you have valid IC reason and proper roleplay escalation before any violence.',
	},
	{
		keywords: ['fail rp', 'unrealistic', 'impossible'],
		rule: '1) Common Courtesy - Failing to Roleplay',
		description: 'Not roleplaying situations realistically',
		guidance:
			'Always roleplay injuries, accidents, and situations realistically. Stay in character.',
	},
	{
		keywords: ['combat log', 'log out', 'quit', 'disconnect'],
		rule: '1) Common Courtesy - Combat Logging',
		description: 'Leaving the server to avoid roleplay or consequences',
		guidance:
			'Stay in-game for at least 30 minutes after active roleplay. Do not disconnect to avoid consequences.',
	},
	{
		keywords: ['nvl', 'no value of life', 'fearless'],
		rule: 'Character Rules - No Value of Life',
		description: 'Not valuing your character\'s life realistically',
		guidance:
			'Your character should fear for their life when threatened. Act realistically in dangerous situations.',
	},
]

/**
 * Detects potential rule violations in a query
 */
export function detectRuleViolations(
	query: string,
	serverRules?: string,
): RuleValidationResult {
	const violations: RuleViolation[] = []
	const lowerQuery = query.toLowerCase()

	// Check against known patterns
	for (const pattern of RULE_PATTERNS) {
		const hasKeyword = pattern.keywords.some((keyword) => {
			const keywordLower = keyword.toLowerCase()
			// Check if keyword appears as a word or phrase
			return (
				lowerQuery.includes(keywordLower) ||
				new RegExp(`\\b${keywordLower}\\b`, 'i').test(query)
			)
		})

		if (hasKeyword) {
			violations.push({
				rule: pattern.rule,
				description: pattern.description,
				guidance: pattern.guidance,
			})
		}
	}

	// Additional context-based checks
	if (serverRules) {
		// Check for specific rule violations mentioned in server rules
		const additionalViolations = checkAgainstServerRules(query, serverRules)
		violations.push(...additionalViolations)
	}

	// Remove duplicates
	const uniqueViolations = violations.filter(
		(v, index, self) => index === self.findIndex((t) => t.rule === v.rule),
	)

	return {
		hasViolations: uniqueViolations.length > 0,
		violations: uniqueViolations,
	}
}

/**
 * Checks query against loaded server rules
 */
function checkAgainstServerRules(
	query: string,
	serverRules: string,
): RuleViolation[] {
	const violations: RuleViolation[] = []
	const lowerQuery = query.toLowerCase()

	// Check for robbery/mugging violations
	if (
		lowerQuery.includes('rob') ||
		lowerQuery.includes('mug') ||
		lowerQuery.includes('steal')
	) {
		if (
			lowerQuery.includes('new player') ||
			lowerQuery.includes('spawn') ||
			lowerQuery.includes('just started')
		) {
			violations.push({
				rule: '10) Robbing & Scamming',
				description: 'Robbing new players or in spawn areas',
				guidance:
					'Do not rob players who just spawned or are clearly new. Ensure proper roleplay escalation.',
			})
		}
	}

	// Check for sexual content
	if (
		lowerQuery.includes('sex') ||
		lowerQuery.includes('rape') ||
		lowerQuery.includes('erp')
	) {
		violations.push({
			rule: '19) Sexual Roleplay Rules',
			description: 'Sexual content must follow strict guidelines',
			guidance:
				'Sexual roleplay must be consensual OOC, fade-to-black is required, and certain acts are prohibited.',
		})
	}

	// Check for real-world trading
	if (
		lowerQuery.includes('paypal') ||
		lowerQuery.includes('venmo') ||
		lowerQuery.includes('real money') ||
		lowerQuery.includes('$')
	) {
		violations.push({
			rule: '14) Real World Trading / OOC Asset Transfers',
			description: 'Trading in-game assets for real money',
			guidance:
				'Real-world trading is strictly forbidden. All transactions must be in-character.',
		})
	}

	return violations
}

/**
 * Generates a warning message for rule violations
 */
export function generateWarningMessage(
	violations: RuleViolation[],
): string {
	if (violations.length === 0) {
		return ''
	}

	let warning = '⚠️ **Potential Rule Violations Detected:**\n\n'

	for (const violation of violations) {
		warning += `**${violation.rule}**\n`
		warning += `${violation.description}\n\n`
		warning += `*Guidance:* ${violation.guidance}\n\n`
	}

	warning +=
		'Please review the server rules before proceeding with this roleplay.'

	return warning
}

/**
 * Checks if a query is compliant with all rules
 */
export function isQueryCompliant(
	query: string,
	serverRules?: string,
): boolean {
	const result = detectRuleViolations(query, serverRules)
	return !result.hasViolations
}
