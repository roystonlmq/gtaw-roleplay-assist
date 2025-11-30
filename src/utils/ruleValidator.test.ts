import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
	detectRuleViolations,
	generateWarningMessage,
	isQueryCompliant,
} from './ruleValidator'

describe('Rule Validator', () => {
	// Feature: rp-assist-app, Property 16: Rule violation warnings
	it('detects potential rule violations in queries', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'powergaming',
					'metagaming',
					'rdm',
					'combat log',
					'nvl',
					'force',
				),
				fc.string({ minLength: 10, maxLength: 100 }),
				(keyword, context) => {
					const query = `${context} ${keyword}`
					const result = detectRuleViolations(query)

					expect(result.hasViolations).toBe(true)
					expect(result.violations.length).toBeGreaterThan(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	// Feature: rp-assist-app, Property 17: Warning completeness
	it('provides complete warnings with rule explanation and guidance', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'I want to powergame',
					'How do I metagame',
					'Can I rdm someone',
					'Should I combat log',
				),
				(query) => {
					const result = detectRuleViolations(query)

					if (result.hasViolations) {
						for (const violation of result.violations) {
							// Each violation should have rule, description, and guidance
							expect(violation.rule).toBeTruthy()
							expect(violation.rule.length).toBeGreaterThan(0)
							expect(violation.description).toBeTruthy()
							expect(violation.description.length).toBeGreaterThan(0)
							expect(violation.guidance).toBeTruthy()
							expect(violation.guidance.length).toBeGreaterThan(0)
						}

						// Warning message should be generated
						const warning = generateWarningMessage(result.violations)
						expect(warning.length).toBeGreaterThan(0)
						expect(warning).toContain('Rule')
						expect(warning).toContain('Guidance')
					}
				},
			),
			{ numRuns: 100 },
		)
	})

	// Feature: rp-assist-app, Property 18: No warnings for compliant queries
	it('does not warn for compliant queries', () => {
		fc.assert(
			fc.property(
				fc.string({ minLength: 10, maxLength: 100 }).filter((s) => {
					const lower = s.toLowerCase()
					return (
						!lower.includes('powergaming') &&
						!lower.includes('metagaming') &&
						!lower.includes('rdm') &&
						!lower.includes('combat log') &&
						!lower.includes('nvl') &&
						!lower.includes('force') &&
						!lower.includes('must') &&
						!lower.includes('ooc')
					)
				}),
				(query) => {
					const result = detectRuleViolations(query)
					const isCompliant = isQueryCompliant(query)

					if (!result.hasViolations) {
						expect(isCompliant).toBe(true)
						expect(result.violations.length).toBe(0)

						const warning = generateWarningMessage(result.violations)
						expect(warning).toBe('')
					}
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects multiple violations in a single query', () => {
		const query =
			'I want to powergame and metagame while doing some rdm and then combat log'
		const result = detectRuleViolations(query)

		expect(result.hasViolations).toBe(true)
		expect(result.violations.length).toBeGreaterThan(1)
	})

	it('removes duplicate violations', () => {
		const query = 'powergaming powergaming powergaming'
		const result = detectRuleViolations(query)

		expect(result.hasViolations).toBe(true)
		// Should only have one powergaming violation despite multiple mentions
		const powergamingViolations = result.violations.filter((v) =>
			v.rule.includes('Powergaming'),
		)
		expect(powergamingViolations.length).toBe(1)
	})
})

describe('Rule Validator - Specific Violations', () => {
	it('detects powergaming violations', () => {
		const queries = [
			'How do I powergame effectively',
			'Can I force actions on players',
			'I want to powergame this situation',
		]

		for (const query of queries) {
			const result = detectRuleViolations(query)
			expect(result.hasViolations).toBe(true)
			expect(
				result.violations.some((v) => v.rule.includes('Powergaming')),
			).toBe(true)
		}
	})

	it('detects metagaming violations', () => {
		const queries = [
			'How do I metagame without getting caught',
			'Can I use ooc information',
			'Is metagaming allowed here',
		]

		for (const query of queries) {
			const result = detectRuleViolations(query)
			expect(result.hasViolations).toBe(true)
			expect(result.violations.some((v) => v.rule.includes('Metagaming'))).toBe(
				true,
			)
		}
	})

	it('detects deathmatching violations', () => {
		const queries = [
			'I want to rdm someone',
			'Can I shoot without reason',
			'Random kill for fun',
		]

		for (const query of queries) {
			const result = detectRuleViolations(query)
			expect(result.hasViolations).toBe(true)
			expect(
				result.violations.some((v) => v.rule.includes('Deathmatching')),
			).toBe(true)
		}
	})

	it('detects combat logging violations', () => {
		const queries = [
			'Should I combat log',
			'I want to log out during a fight',
			'Can I disconnect to avoid arrest',
		]

		for (const query of queries) {
			const result = detectRuleViolations(query)
			expect(result.hasViolations).toBe(true)
			expect(
				result.violations.some((v) => v.rule.includes('Combat Logging')),
			).toBe(true)
		}
	})

	it('detects robbery violations with server rules', () => {
		const serverRules = 'Do not rob new players or in spawn areas'
		const query = 'I want to rob a new player who just spawned'
		const result = detectRuleViolations(query, serverRules)

		expect(result.hasViolations).toBe(true)
		expect(
			result.violations.some((v) => v.rule.includes('Robbing & Scamming')),
		).toBe(true)
	})

	it('allows legitimate roleplay queries', () => {
		const queries = [
			'How do I roleplay a mechanic',
			'What emotes should I use for cooking',
			'How do I roleplay a traffic stop',
			'What is good roleplay for a doctor',
		]

		for (const query of queries) {
			const result = detectRuleViolations(query)
			expect(result.hasViolations).toBe(false)
			expect(result.violations.length).toBe(0)
		}
	})

	it('generates formatted warning messages', () => {
		const query = 'I want to powergame'
		const result = detectRuleViolations(query)
		const warning = generateWarningMessage(result.violations)

		expect(warning).toContain('⚠️')
		expect(warning).toContain('Potential Rule Violations')
		expect(warning).toContain('Powergaming')
		expect(warning).toContain('Guidance')
		expect(warning).toContain('server rules')
	})
})
