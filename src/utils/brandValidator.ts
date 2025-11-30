// Utility to validate brand name replacements in output

export interface BrandMapping {
	realWorld: string
	gta: string
}

export interface BrandValidationResult {
	isValid: boolean
	violations: BrandViolation[]
}

export interface BrandViolation {
	realWorldBrand: string
	gtaBrand: string
	context: string
}

/**
 * Common brand mappings (real-world → GTA)
 */
export const COMMON_BRAND_MAPPINGS: BrandMapping[] = [
	// Tech brands
	{ realWorld: 'Apple', gta: 'iFruit' },
	{ realWorld: 'Microsoft', gta: 'Fruit' },
	{ realWorld: 'Google', gta: 'Fruit' },

	// Car brands - American
	{ realWorld: 'Dodge', gta: 'Bravado' },
	{ realWorld: 'Ford', gta: 'Vapid' },
	{ realWorld: 'Chevrolet', gta: 'Declasse' },
	{ realWorld: 'Chevy', gta: 'Declasse' },
	{ realWorld: 'Cadillac', gta: 'Albany' },
	{ realWorld: 'Chrysler', gta: 'Schyster' },
	{ realWorld: 'Jeep', gta: 'Canis' },
	{ realWorld: 'Hummer', gta: 'Mammoth' },
	{ realWorld: 'GMC', gta: 'Brute' },
	{ realWorld: 'Pontiac', gta: 'Imponte' },

	// Car brands - German
	{ realWorld: 'BMW', gta: 'Ubermacht' },
	{ realWorld: 'Mercedes', gta: 'Benefactor' },
	{ realWorld: 'Mercedes-Benz', gta: 'Benefactor' },
	{ realWorld: 'Audi', gta: 'Obey' },
	{ realWorld: 'Porsche', gta: 'Pfister' },
	{ realWorld: 'Volkswagen', gta: 'Bürgerfahrzeug' },
	{ realWorld: 'VW', gta: 'BF' },

	// Car brands - Japanese
	{ realWorld: 'Toyota', gta: 'Karin' },
	{ realWorld: 'Honda', gta: 'Dinka' },
	{ realWorld: 'Nissan', gta: 'Annis' },
	{ realWorld: 'Mitsubishi', gta: 'Maibatsu' },
	{ realWorld: 'Lexus', gta: 'Emperor' },
	{ realWorld: 'Subaru', gta: 'Karin' },
	{ realWorld: 'Mazda', gta: 'Dinka' },
	{ realWorld: 'Infiniti', gta: 'Fathom' },
	{ realWorld: 'Kawasaki', gta: 'Nagasaki' },
	{ realWorld: 'Suzuki', gta: 'Shitzu' },

	// Car brands - Italian
	{ realWorld: 'Lamborghini', gta: 'Pegassi' },
	{ realWorld: 'Ferrari', gta: 'Grotti' },
	{ realWorld: 'Maserati', gta: 'Lampadati' },
	{ realWorld: 'Ducati', gta: 'Principe' },

	// Car brands - British
	{ realWorld: 'Jaguar', gta: 'Ocelot' },
	{ realWorld: 'Aston Martin', gta: 'Dewbauchee' },
	{ realWorld: 'Rolls Royce', gta: 'Enus' },
	{ realWorld: 'Bentley', gta: 'Enus' },
	{ realWorld: 'Mini', gta: 'Weeny' },
	{ realWorld: 'Land Rover', gta: 'Gallivanter' },

	// Car brands - Other
	{ realWorld: 'Tesla', gta: 'Coil' },
	{ realWorld: 'Bugatti', gta: 'Truffade' },
	{ realWorld: 'Volvo', gta: 'Vulcar' },
	{ realWorld: 'Hyundai', gta: 'Bollokan' },
	{ realWorld: 'Fisker', gta: 'Hijak' },
	{ realWorld: 'Koenigsegg', gta: 'Overflod' },
]

/**
 * Specific vehicle model mappings
 */
export const VEHICLE_MODEL_MAPPINGS: BrandMapping[] = [
	{ realWorld: 'Dodge Charger', gta: 'Buffalo' },
	{ realWorld: 'Charger', gta: 'Buffalo' },
	{ realWorld: 'Corvette', gta: 'Coquette' },
	{ realWorld: 'Mustang', gta: 'Dominator' },
	{ realWorld: 'Camaro', gta: 'Gauntlet' },
]

/**
 * Load brand mappings from car brands file content
 */
export function parseBrandMappings(carBrandsContent: string): BrandMapping[] {
	const mappings: BrandMapping[] = []
	const lines = carBrandsContent.split('\n')

	for (const line of lines) {
		// Match patterns like "GTA X and real world Y" or "GTA X is real world Y"
		const match = line.match(
			/GTA\s+(\w+(?:\s+\w+)?)\s+(?:and|is)\s+real world\s+([^-\n]+)/i,
		)
		if (match) {
			const gta = match[1].trim()
			const realWorld = match[2].trim()
			mappings.push({ realWorld, gta })
		}
	}

	return mappings
}

/**
 * Validates that real-world brand names are replaced with GTA equivalents
 */
export function validateBrandReplacements(
	output: string,
	customMappings: BrandMapping[] = [],
): BrandValidationResult {
	const violations: BrandViolation[] = []
	const allMappings = [
		...COMMON_BRAND_MAPPINGS,
		...VEHICLE_MODEL_MAPPINGS,
		...customMappings,
	]

	// Check for each real-world brand
	for (const mapping of allMappings) {
		// Use word boundaries to avoid false positives
		const pattern = new RegExp(`\\b${mapping.realWorld}\\b`, 'gi')
		const matches = [...output.matchAll(pattern)]

		for (const match of matches) {
			// Get context around the match
			const start = Math.max(0, match.index! - 30)
			const end = Math.min(output.length, match.index! + match[0].length + 30)
			const context = output.substring(start, end)

			violations.push({
				realWorldBrand: match[0],
				gtaBrand: mapping.gta,
				context: context.trim(),
			})
		}
	}

	return {
		isValid: violations.length === 0,
		violations,
	}
}

/**
 * Checks if a specific brand replacement is correct
 */
export function checkBrandReplacement(
	realWorldBrand: string,
	expectedGtaBrand: string,
	output: string,
): boolean {
	// Check if the real-world brand appears in the output
	const realWorldPattern = new RegExp(`\\b${realWorldBrand}\\b`, 'i')
	const hasRealWorld = realWorldPattern.test(output)

	// If real-world brand is found, it's incorrect
	if (hasRealWorld) {
		return false
	}

	// Check if GTA brand is used instead
	const gtaPattern = new RegExp(`\\b${expectedGtaBrand}\\b`, 'i')
	const hasGta = gtaPattern.test(output)

	return hasGta
}
