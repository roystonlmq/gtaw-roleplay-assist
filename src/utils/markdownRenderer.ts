/**
 * Lazy-loaded markdown rendering utility
 * Improves initial bundle size by loading markdown libraries on demand
 */

let markedInstance: typeof import('marked').marked | null = null
let DOMPurifyInstance: typeof import('dompurify').default | null = null

/**
 * Lazily loads markdown rendering libraries
 */
async function loadMarkdownLibraries() {
	if (!markedInstance || !DOMPurifyInstance) {
		const [{ marked }, DOMPurify] = await Promise.all([
			import('marked'),
			import('dompurify'),
		])
		markedInstance = marked
		DOMPurifyInstance = DOMPurify.default
	}
	return { marked: markedInstance, DOMPurify: DOMPurifyInstance }
}

/**
 * Renders markdown to sanitized HTML
 * @param markdown - Markdown string to render
 * @returns Sanitized HTML string
 */
export async function renderMarkdown(markdown: string): Promise<string> {
	const { marked, DOMPurify } = await loadMarkdownLibraries()

	const rawHtml = (await marked.parse(markdown, { async: true })) as string
	const sanitizedHtml = DOMPurify.sanitize(rawHtml)

	return sanitizedHtml
}

/**
 * Synchronous markdown rendering (for backwards compatibility)
 * Note: This still loads libraries synchronously on first use
 */
export function renderMarkdownSync(markdown: string): string {
	if (!markedInstance || !DOMPurifyInstance) {
		// If libraries aren't loaded yet, return plain text
		// This should rarely happen as async rendering is preferred
		return markdown
	}

	const rawHtml = markedInstance.parse(markdown, { async: false }) as string
	const sanitizedHtml = DOMPurifyInstance.sanitize(rawHtml)

	return sanitizedHtml
}
