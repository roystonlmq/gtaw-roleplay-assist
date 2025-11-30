import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
	validateOutputStructure,
	validateEmoteCommands,
	validateDoEmotesThirdPerson,
	validateCommandUsage,
	detectSections,
} from './outputValidator'

describe('Output Validator', () => {
	// Feature: rp-assist-app, Property 9: Output format structure
	it('validates that output contains all required sections', () => {
		fc.assert(
			fc.property(
				fc.record({
					phase: fc.string({ minLength: 1, maxLength: 100 }),
					scenario: fc.string({ minLength: 1, maxLength: 200 }),
					emote: fc.string({ minLength: 1, maxLength: 100 }),
					dialogue: fc.string({ minLength: 1, maxLength: 100 }),
					followUp: fc.string({ minLength: 1, maxLength: 100 }),
				}),
				(sections) => {
					// Create output with all required sections
					const output = `
Phase: ${sections.phase}
Scenario: ${sections.scenario}
Suggested emotes:
- /me ${sections.emote}
Suggested dialogue:
- "${sections.dialogue}"
Follow-up development:
- ${sections.followUp}
          `

					const result = validateOutputStructure(output)
					expect(result.isValid).toBe(true)
					expect(result.errors.length).toBe(0)

					// Verify sections are detected
					const detected = detectSections(output)
					expect(detected.hasPhases).toBe(true)
					expect(detected.hasScenarios).toBe(true)
					expect(detected.hasEmotes).toBe(true)
					expect(detected.hasDialogue).toBe(true)
					expect(detected.hasFollowUp).toBe(true)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects missing sections in output', () => {
		fc.assert(
			fc.property(fc.string({ minLength: 0, maxLength: 500 }), (output) => {
				const result = validateOutputStructure(output)
				const detected = detectSections(output)

				// If any section is missing, validation should fail
				const allSectionsPresent =
					detected.hasPhases &&
					detected.hasScenarios &&
					detected.hasEmotes &&
					detected.hasDialogue &&
					detected.hasFollowUp

				if (!allSectionsPresent) {
					expect(result.isValid).toBe(false)
					expect(result.errors.length).toBeGreaterThan(0)
				}
			}),
			{ numRuns: 100 },
		)
	})

	// Feature: rp-assist-app, Property 11: Emote command syntax
	it('validates emote command syntax (/me, /my, /do)', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						command: fc.constantFrom('/me', '/my', '/do'),
						text: fc
							.string({ minLength: 1, maxLength: 100 })
							.filter((s) => !/\/\w+/.test(s)), // Avoid text that looks like commands
					}),
					{ minLength: 1, maxLength: 10 },
				),
				(emotes) => {
					const output = emotes
						.map((e) => `${e.command} ${e.text}`)
						.join('\n')

					const result = validateEmoteCommands(output)
					expect(result.isValid).toBe(true)
					expect(result.errors.length).toBe(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects invalid emote commands', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						command: fc
							.string({ minLength: 2, maxLength: 10 })
							.filter((s) => /^\w+$/.test(s)) // Only alphanumeric
							.map((s) => `/${s}`),
						text: fc
							.string({ minLength: 1, maxLength: 50 })
							.filter((s) => !/\/\w+/.test(s)), // Avoid text that looks like commands
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(emotes) => {
					const validCommands = ['/me', '/my', '/do']
					const hasInvalidCommand = emotes.some(
						(e) => !validCommands.includes(e.command.toLowerCase()),
					)

					if (hasInvalidCommand) {
						const output = emotes
							.map((e) => `${e.command} ${e.text}`)
							.join('\n')
						const result = validateEmoteCommands(output)

						// Should detect at least one invalid command
						expect(result.isValid).toBe(false)
						expect(result.errors.length).toBeGreaterThan(0)
					}
				},
			),
			{ numRuns: 100 },
		)
	})

	// Feature: rp-assist-app, Property 14: Third-person /do emotes
	it('validates /do emotes use third-person perspective', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						subject: fc.constantFrom(
							'he',
							'she',
							'they',
							'the character',
							'John',
						),
						action: fc
							.string({ minLength: 5, maxLength: 50 })
							.filter((s) => !/\b(i|me|my|mine|myself)\b/i.test(s)), // Avoid first-person pronouns
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(emotes) => {
					const output = emotes
						.map((e) => `/do ${e.subject} ${e.action}`)
						.join('\n')

					const result = validateDoEmotesThirdPerson(output)
					expect(result.isValid).toBe(true)
					expect(result.errors.length).toBe(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects first-person pronouns in /do emotes', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						pronoun: fc.constantFrom('I', 'me', 'my', 'mine', 'myself'),
						action: fc.string({ minLength: 5, maxLength: 50 }),
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(emotes) => {
					const output = emotes
						.map((e) => `/do ${e.pronoun} ${e.action}`)
						.join('\n')

					const result = validateDoEmotesThirdPerson(output)
					expect(result.isValid).toBe(false)
					expect(result.errors.length).toBeGreaterThan(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	// Feature: rp-assist-app, Property 15: Valid command usage
	it('validates only GTA:W commands are used', () => {
		const validCommands = ['/me', '/my', '/do', '/b', '/s', '/w']

		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						command: fc.constantFrom(...validCommands),
						text: fc
							.string({ minLength: 1, maxLength: 50 })
							.filter((s) => !/\/\w+/.test(s)), // Avoid text that looks like commands
					}),
					{ minLength: 1, maxLength: 10 },
				),
				(commands) => {
					const output = commands
						.map((c) => `${c.command} ${c.text}`)
						.join('\n')

					const result = validateCommandUsage(output, validCommands)
					expect(result.isValid).toBe(true)
					expect(result.errors.length).toBe(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects commands not in GTA:W command list', () => {
		const validCommands = ['/me', '/my', '/do']

		fc.assert(
			fc.property(
				fc.array(
					fc
						.string({ minLength: 2, maxLength: 10 })
						.filter((s) => /^\w+$/.test(s)) // Only alphanumeric
						.map((s) => `/${s}`),
					{ minLength: 1, maxLength: 5 },
				),
				(commands) => {
					const hasInvalidCommand = commands.some(
						(cmd) => !validCommands.includes(cmd.toLowerCase()),
					)

					if (hasInvalidCommand) {
						const output = commands.join(' test\n')
						const result = validateCommandUsage(output, validCommands)

						expect(result.isValid).toBe(false)
						expect(result.errors.length).toBeGreaterThan(0)
					}
				},
			),
			{ numRuns: 100 },
		)
	})
})
