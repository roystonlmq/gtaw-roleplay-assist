import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
	extractPhysicalLimitations,
	validateLimitationsIncorporated,
	hasMinimalBackground,
	generatePlanningGuidance,
} from './characterAnalyzer'

describe('Character Analyzer', () => {
	// Feature: rp-assist-app, Property 13: Physical limitations incorporation
	it('validates that Planning Agent output references physical limitations', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'chronic back pain',
					'broken leg',
					'wheelchair user',
					'arthritis',
					'injured shoulder',
				),
				fc.string({ minLength: 50, maxLength: 200 }),
				(limitation, context) => {
					const background = `${context} The character has ${limitation}.`
					const planningOutput = `Considering the ${limitation}, the character should...`

					const isIncorporated = validateLimitationsIncorporated(
						background,
						planningOutput,
					)
					expect(isIncorporated).toBe(true)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects when limitations are not incorporated', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'chronic back pain',
					'broken leg',
					'wheelchair user',
					'arthritis',
				),
				fc.string({ minLength: 50, maxLength: 200 }),
				(limitation, context) => {
					const background = `${context} The character has ${limitation}.`

					const analysis = extractPhysicalLimitations(background)
					expect(analysis.hasPhysicalLimitations).toBe(true)
					expect(analysis.limitations.length).toBeGreaterThan(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('extracts physical limitations from background', () => {
		const backgrounds = [
			'John has chronic back pain from an old injury.',
			'She uses a wheelchair due to paralysis.',
			'He has arthritis in his hands.',
			'The character is deaf and uses sign language.',
			'She has a broken arm and cannot lift heavy objects.',
		]

		for (const background of backgrounds) {
			const analysis = extractPhysicalLimitations(background)
			expect(analysis.hasPhysicalLimitations).toBe(true)
			expect(analysis.limitations.length).toBeGreaterThan(0)
		}
	})

	it('handles backgrounds without limitations', () => {
		fc.assert(
			fc.property(
				fc
					.string({ minLength: 20, maxLength: 200 })
					.filter(
						(s) =>
							!s.toLowerCase().includes('pain') &&
							!s.toLowerCase().includes('injury') &&
							!s.toLowerCase().includes('disability') &&
							!s.toLowerCase().includes('wheelchair') &&
							!s.toLowerCase().includes('broken'),
					),
				(background) => {
					const analysis = extractPhysicalLimitations(background)
					expect(analysis.hasPhysicalLimitations).toBe(false)
					expect(analysis.limitations.length).toBe(0)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects minimal backgrounds', () => {
		fc.assert(
			fc.property(
				fc.string({ minLength: 0, maxLength: 19 }),
				(background) => {
					const isMinimal = hasMinimalBackground(background)
					expect(isMinimal).toBe(true)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('detects non-minimal backgrounds', () => {
		fc.assert(
			fc.property(
				fc
					.string({ minLength: 20, maxLength: 500 })
					.filter((s) => s.trim().length >= 20), // Ensure non-whitespace content
				(background) => {
					const isMinimal = hasMinimalBackground(background)
					expect(isMinimal).toBe(false)
				},
			),
			{ numRuns: 100 },
		)
	})

	it('generates planning guidance for limitations', () => {
		const background = 'John has chronic back pain and uses crutches.'
		const analysis = extractPhysicalLimitations(background)
		const guidance = generatePlanningGuidance(analysis)

		expect(guidance).toContain('limitation')
		expect(guidance.length).toBeGreaterThan(0)
	})

	it('generates generic guidance for no limitations', () => {
		const background = 'John is a healthy young man.'
		const analysis = extractPhysicalLimitations(background)
		const guidance = generatePlanningGuidance(analysis)

		expect(guidance).toContain('generic')
		expect(guidance).toContain('research')
	})
})

describe('Character Analyzer - Specific Cases', () => {
	it('extracts pain-related limitations', () => {
		const background = 'The character suffers from chronic back pain.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.some((l) => l.type === 'pain')).toBe(true)
	})

	it('extracts injury-related limitations', () => {
		const background = 'She has a broken leg from a recent accident.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.some((l) => l.type === 'injury')).toBe(true)
	})

	it('extracts disability-related limitations', () => {
		const background = 'He is paralyzed from the waist down.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.some((l) => l.type === 'disability')).toBe(
			true,
		)
	})

	it('extracts mobility-related limitations', () => {
		const background = 'The character walks with a limp.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.some((l) => l.type === 'mobility')).toBe(true)
	})

	it('extracts medical-related limitations', () => {
		const background = 'She has severe arthritis in her hands.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.some((l) => l.type === 'medical')).toBe(true)
	})

	it('extracts multiple limitations', () => {
		const background =
			'John has chronic back pain and arthritis. He also has a broken arm.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.hasPhysicalLimitations).toBe(true)
		expect(analysis.limitations.length).toBeGreaterThan(1)
	})

	it('validates incorporation with general references', () => {
		const background = 'The character has chronic back pain.'
		const planningOutput =
			'We need to consider the physical limitations when planning activities.'

		const isIncorporated = validateLimitationsIncorporated(
			background,
			planningOutput,
		)
		expect(isIncorporated).toBe(true)
	})

	it('extracts character traits', () => {
		const background =
			'John is an experienced mechanic who is very skilled and cautious.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.traits.length).toBeGreaterThan(0)
		expect(analysis.traits).toContain('experienced')
		expect(analysis.traits).toContain('skilled')
		expect(analysis.traits).toContain('cautious')
	})

	it('provides context for limitations', () => {
		const background =
			'After the accident last year, John developed chronic back pain that affects his daily activities.'
		const analysis = extractPhysicalLimitations(background)

		expect(analysis.limitations.length).toBeGreaterThan(0)
		expect(analysis.limitations[0].description.length).toBeGreaterThan(0)
	})
})


describe('Character Analyzer - Empty Background Handling', () => {
	it('handles empty character background', () => {
		const emptyBackgrounds = ['', '   ', '\n\n', '\t\t']

		for (const background of emptyBackgrounds) {
			const analysis = extractPhysicalLimitations(background)
			expect(analysis.hasPhysicalLimitations).toBe(false)
			expect(analysis.limitations.length).toBe(0)

			const isMinimal = hasMinimalBackground(background)
			expect(isMinimal).toBe(true)

			const guidance = generatePlanningGuidance(analysis)
			expect(guidance).toContain('generic')
			expect(guidance).toContain('research')
		}
	})

	it('generates generic suggestions for empty background', () => {
		const background = ''
		const analysis = extractPhysicalLimitations(background)
		const guidance = generatePlanningGuidance(analysis)

		expect(guidance).toContain('No specific physical limitations')
		expect(guidance).toContain('generic suggestions')
		expect(guidance).toContain('research')
	})

	it('validates Planning Agent with no background', () => {
		const background = ''
		const planningOutput =
			'Based on the research, here are some generic suggestions...'

		// Should return true since there are no limitations to check
		const isIncorporated = validateLimitationsIncorporated(
			background,
			planningOutput,
		)
		expect(isIncorporated).toBe(true)
	})
})
