/**
 * Performance monitoring utilities
 * Helps track and optimize application performance
 */

interface PerformanceMetric {
	name: string
	duration: number
	timestamp: number
}

const metrics: PerformanceMetric[] = []
const MAX_METRICS = 100 // Keep only last 100 metrics

/**
 * Measures the execution time of a function
 */
export async function measurePerformance<T>(
	name: string,
	fn: () => Promise<T>,
): Promise<T> {
	const startTime = performance.now()

	try {
		const result = await fn()
		const duration = performance.now() - startTime

		recordMetric(name, duration)

		// Log slow operations (> 1 second)
		if (duration > 1000) {
			console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`)
		}

		return result
	} catch (error) {
		const duration = performance.now() - startTime
		recordMetric(`${name} (error)`, duration)
		throw error
	}
}

/**
 * Records a performance metric
 */
function recordMetric(name: string, duration: number): void {
	metrics.push({
		name,
		duration,
		timestamp: Date.now(),
	})

	// Keep only last MAX_METRICS
	if (metrics.length > MAX_METRICS) {
		metrics.shift()
	}
}

/**
 * Gets performance statistics for a specific operation
 */
export function getPerformanceStats(name: string): {
	count: number
	average: number
	min: number
	max: number
} | null {
	const operationMetrics = metrics.filter((m) => m.name === name)

	if (operationMetrics.length === 0) {
		return null
	}

	const durations = operationMetrics.map((m) => m.duration)
	const sum = durations.reduce((a, b) => a + b, 0)

	return {
		count: operationMetrics.length,
		average: sum / operationMetrics.length,
		min: Math.min(...durations),
		max: Math.max(...durations),
	}
}

/**
 * Gets all recorded metrics
 */
export function getAllMetrics(): PerformanceMetric[] {
	return [...metrics]
}

/**
 * Clears all recorded metrics
 */
export function clearMetrics(): void {
	metrics.length = 0
}

/**
 * Logs performance summary to console
 */
export function logPerformanceSummary(): void {
	const uniqueOperations = [...new Set(metrics.map((m) => m.name))]

	console.group('Performance Summary')
	for (const operation of uniqueOperations) {
		const stats = getPerformanceStats(operation)
		if (stats) {
			console.log(
				`${operation}: ${stats.count} calls, avg ${stats.average.toFixed(2)}ms, min ${stats.min.toFixed(2)}ms, max ${stats.max.toFixed(2)}ms`,
			)
		}
	}
	console.groupEnd()
}
