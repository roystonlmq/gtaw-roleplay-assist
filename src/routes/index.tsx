import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { CharacterProfile } from '@/components/CharacterProfile'
import { ChatInterface } from '@/components/ChatInterface'
import { PromptInput } from '@/components/PromptInput'
import { StorageService } from '@/services/StorageService'
import { AgentPipelineService } from '@/services/AgentPipelineService'
import { LLMService } from '@/services/LLMService'
import type {
	Message,
	CharacterProfile as CharacterProfileType,
	ContextFiles,
} from '@/types'

export const Route = createFileRoute('/')({ component: App })

function App() {
	const [character, setCharacter] = useState<CharacterProfileType>({
		name: '',
		background: '',
		autoUpdateHistory: true,
	})
	const [messages, setMessages] = useState<Message[]>([])
	const [isProcessing, setIsProcessing] = useState(false)

	// Load messages on mount
	useEffect(() => {
		const savedMessages = StorageService.loadMessages()
		if (savedMessages.length > 0) {
			setMessages(savedMessages)
		}
	}, [])

	// Save messages whenever they change
	useEffect(() => {
		if (messages.length > 0) {
			StorageService.saveMessages(messages)
		}
	}, [messages])

	const handleCharacterUpdate = (updatedProfile: CharacterProfileType) => {
		setCharacter(updatedProfile)
	}

	const handleQuerySubmit = async (query: string) => {
		if (!query.trim()) return

		setIsProcessing(true)

		// Add user message
		const userMessage: Message = {
			id: crypto.randomUUID(),
			role: 'user',
			content: query,
			timestamp: new Date(),
		}
		setMessages((prev) => [...prev, userMessage])

		try {
			// Load context files
			const contextFiles: ContextFiles = {
				commands: await loadContextFile('/gta-w_cmds_list.md'),
				rules: await loadContextFile('/gta-w_server_rules.md'),
				carBrands: await loadContextFile('/gta-w_car_brands.md'),
			}

			// Process query through agent pipeline
			const llmService = new LLMService()
			const agentPipeline = new AgentPipelineService(llmService)
			const response = await agentPipeline.processQuery(
				query,
				character,
				contextFiles,
			)

			// Add assistant response
			const assistantMessage: Message = {
				id: crypto.randomUUID(),
				role: 'assistant',
				content: response.formatted,
				timestamp: new Date(),
			}
			setMessages((prev) => [...prev, assistantMessage])

			// Update character background with history summary if enabled
			if (character.autoUpdateHistory && response.historySummary) {
				const updatedCharacter = {
					...character,
					background: `${character.background}\n\n${response.historySummary}`.trim(),
				}
				setCharacter(updatedCharacter)
				StorageService.saveCharacter(updatedCharacter)
			}
		} catch (error) {
			// Log error for debugging
			console.error('Query processing error:', error)

			// Add user-friendly error message
			const errorMessage: Message = {
				id: crypto.randomUUID(),
				role: 'assistant',
				content: `**Error:** ${error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.'}`,
				timestamp: new Date(),
			}
			setMessages((prev) => [...prev, errorMessage])
		} finally {
			setIsProcessing(false)
		}
	}

	async function loadContextFile(path: string): Promise<string> {
		try {
			const response = await fetch(path)
			if (!response.ok) {
				console.warn(`Failed to load context file: ${path}`)
				return ''
			}
			return await response.text()
		} catch (error) {
			console.warn(`Error loading context file ${path}:`, error)
			return ''
		}
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-pink-900">
			<div className="container mx-auto px-4 py-8 max-w-7xl">
				{/* Header */}
				<header className="mb-8 text-center">
					<h1 className="text-5xl font-black text-white mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
						RP Assist
					</h1>
					<p className="text-gray-300 text-lg">
						Your GTA:World Roleplay Assistant
					</p>
				</header>

				{/* Main Content */}
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Character Profile - Left Column */}
					<div className="lg:col-span-1">
						<CharacterProfile onCharacterUpdate={handleCharacterUpdate} />
					</div>

					{/* Chat Interface - Right Column */}
					<div className="lg:col-span-2 flex flex-col gap-4">
						<div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 flex-1 min-h-[600px] flex flex-col">
							<h2 className="text-2xl font-bold text-white mb-4">
								Roleplay Assistant
							</h2>
							<div className="flex-1 overflow-hidden">
								<ChatInterface
									messages={messages}
									isProcessing={isProcessing}
								/>
							</div>
						</div>

						{/* Prompt Input */}
						<div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-4">
							<PromptInput
								onSubmit={handleQuerySubmit}
								disabled={isProcessing}
							/>
						</div>
					</div>
				</div>

				{/* Footer */}
				<footer className="mt-8 text-center text-gray-400 text-sm">
					<p>
						Remember to follow{' '}
						<a
							href="https://gta.world/rules"
							target="_blank"
							rel="noopener noreferrer"
							className="text-purple-400 hover:text-purple-300 transition-colors"
						>
							GTA:World server rules
						</a>{' '}
						at all times
					</p>
				</footer>
			</div>
		</div>
	)
}
