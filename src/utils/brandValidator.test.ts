import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
	COMMON_BRAND_MAPPINGS,
	checkBrandReplacement,
	parseBrandMappings,
	VEHICLE_MODEL_MAPPINGS,
	validateBrandReplacements,
} from "./brandValidator";

const neutralContext = fc
	.string({ minLength: 10, maxLength: 100 })
	.filter((value) => validateBrandReplacements(value).isValid);

describe("Brand Validator", () => {
	// Feature: rp-assist-app, Property 19: Brand name replacement
	it("validates that real-world brands are replaced with GTA equivalents", () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						mapping: fc.constantFrom(
							...COMMON_BRAND_MAPPINGS,
							...VEHICLE_MODEL_MAPPINGS,
						),
						context: neutralContext,
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(items) => {
					// Create output using GTA brands (correct)
					const correctOutput = items
						.map((item) => `${item.context} ${item.mapping.gta}`)
						.join(" ");

					const result = validateBrandReplacements(correctOutput);
					expect(result.isValid).toBe(true);
					expect(result.violations.length).toBe(0);
				},
			),
			{ numRuns: 100 },
		);
	});

	it("detects real-world brand names in output", () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						mapping: fc.constantFrom(
							...COMMON_BRAND_MAPPINGS,
							...VEHICLE_MODEL_MAPPINGS,
						),
						context: neutralContext,
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(items) => {
					// Create output using real-world brands (incorrect)
					const incorrectOutput = items
						.map((item) => `${item.context} ${item.mapping.realWorld}`)
						.join(" ");

					const result = validateBrandReplacements(incorrectOutput);
					expect(result.isValid).toBe(false);
					expect(result.violations.length).toBeGreaterThan(0);

					// Each violation should reference the correct GTA brand
					for (const violation of result.violations) {
						const mapping = items.find(
							(i) =>
								i.mapping.realWorld.toLowerCase() ===
								violation.realWorldBrand.toLowerCase(),
						);
						if (mapping) {
							expect(violation.gtaBrand).toBe(mapping.mapping.gta);
						}
					}
				},
			),
			{ numRuns: 100 },
		);
	});

	it("validates specific brand replacements", () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...COMMON_BRAND_MAPPINGS, ...VEHICLE_MODEL_MAPPINGS),
				neutralContext,
				(mapping, context) => {
					// Output with GTA brand should pass
					const correctOutput = `${context} ${mapping.gta}`;
					const isCorrect = checkBrandReplacement(
						mapping.realWorld,
						mapping.gta,
						correctOutput,
					);
					expect(isCorrect).toBe(true);

					// Output with real-world brand should fail
					const incorrectOutput = `${context} ${mapping.realWorld}`;
					const isIncorrect = checkBrandReplacement(
						mapping.realWorld,
						mapping.gta,
						incorrectOutput,
					);
					expect(isIncorrect).toBe(false);
				},
			),
			{ numRuns: 100 },
		);
	});

	it("parses brand mappings from car brands file", () => {
		const sampleContent = `
GTA Ubermacht is real world BMW
GTA Pegassi is real world Lamborghini
GTA Bravado is real world Dodge
GTA Vapid and real world Ford
    `;

		const mappings = parseBrandMappings(sampleContent);

		expect(mappings.length).toBeGreaterThan(0);
		expect(
			mappings.some((m) => m.gta === "Ubermacht" && m.realWorld === "BMW"),
		).toBe(true);
		expect(
			mappings.some((m) => m.gta === "Bravado" && m.realWorld === "Dodge"),
		).toBe(true);
	});
});

describe("Brand Validator - Specific Requirements", () => {
	// Test specific brand replacements from requirements
	it('replaces "Apple" with "iFruit"', () => {
		const output = "The character uses an iFruit phone";
		const result = validateBrandReplacements(output);
		expect(result.isValid).toBe(true);

		const incorrectOutput = "The character uses an Apple phone";
		const incorrectResult = validateBrandReplacements(incorrectOutput);
		expect(incorrectResult.isValid).toBe(false);
		expect(
			incorrectResult.violations.some((v) => v.gtaBrand === "iFruit"),
		).toBe(true);
	});

	it('replaces "Dodge Charger" with "Buffalo"', () => {
		const output = "He drives a Buffalo";
		const result = validateBrandReplacements(output);
		expect(result.isValid).toBe(true);

		const incorrectOutput = "He drives a Dodge Charger";
		const incorrectResult = validateBrandReplacements(incorrectOutput);
		expect(incorrectResult.isValid).toBe(false);
		expect(
			incorrectResult.violations.some((v) => v.gtaBrand === "Buffalo"),
		).toBe(true);
	});

	it("handles case-insensitive brand matching", () => {
		const outputs = [
			"The character uses an apple phone",
			"The character uses an APPLE phone",
			"The character uses an Apple phone",
		];

		for (const output of outputs) {
			const result = validateBrandReplacements(output);
			expect(result.isValid).toBe(false);
			expect(result.violations.length).toBeGreaterThan(0);
		}
	});

	it("uses word boundaries to avoid false positives", () => {
		// "Apple" in "Pineapple" should not trigger
		const output = "The character eats a pineapple";
		const result = validateBrandReplacements(output);
		expect(result.isValid).toBe(true);
	});

	it("provides context for violations", () => {
		const output =
			"The character pulls out their Apple phone and checks the time";
		const result = validateBrandReplacements(output);

		expect(result.isValid).toBe(false);
		expect(result.violations.length).toBe(1);
		expect(result.violations[0].context).toContain("Apple");
		expect(result.violations[0].context.length).toBeGreaterThan(0);
	});
});
