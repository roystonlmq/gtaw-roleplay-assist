# Design Document

## Overview

RP Assist is a web application that provides AI-powered roleplay guidance for GTA:World players. The system uses a three-stage agent pipeline (Research → Planning → Implementation) to generate contextually appropriate emotes, dialogue, and actions based on character background and real-world research.

The application is built as a single-page application using TanStack Start with React 19, featuring a chat-style interface where users input their character information and roleplay queries, then receive formatted suggestions that comply with GTA:W server rules and conventions.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    UI[React UI Layer]
    Storage[Browser Storage]
    AgentPipeline[Agent Pipeline Orchestrator]
    Research[Research Agent]
    Planning[Planning Agent]
    Implementation[Implementation Agent]
    LLM[LLM Service - Gemini]
    Context[Context Files]
    
    UI -->|User Query| AgentPipeline
    UI -->|Read/Write| Storage
    AgentPipeline -->|1. Query + Context| Research
    Research -->|Research Results| Planning
    Planning -->|Adapted Research| Implementation
    Implementation -->|Formatted Suggestions| UI
    
    Research -->|API Call| LLM
    Planning -->|API Call| LLM
    Implementation -->|API Call| LLM
    
    Research -.->|Reference| Context
    Implementation -.->|Reference| Context
    
    Storage -->|Character Data| AgentPipeline
```

### Technology Stack

- **Frontend Framework**: TanStack Start (React 19)
- **Styling**: Tailwind CSS 4 with custom gradient backgrounds
- **State Management**: React hooks and local state
- **Persistence**: Browser localStorage for character data
- **LLM Provider**: Google Gemini API
- **Build Tool**: Vite 7
- **Deployment**: Cloudflare Pages

### Agent Pipeline Architecture

The agent pipeline processes user queries through three sequential stages:

1. **Research Agent**: Conducts research on the requested activity using web search and authoritative sources
2. **Planning Agent**: Adapts research findings to the specific character's background and attributes
3. **Implementation Agent**: Generates formatted roleplay suggestions with emotes, dialogue, and warnings

Each agent receives:
- The user's query
- Character name and background
- Output from the previous agent (except Research)
- Relevant context files (GTA:W rules, commands, brand mappings)

## Components and Interfaces

### UI Components

#### CharacterProfile Component
Manages character information input and persistence.

```typescript
interface CharacterProfileProps {
  onCharacterUpdate: (profile: CharacterProfile) => void
}

interface CharacterProfile {
  name: string
  background: string
  autoUpdateHistory: boolean  // Default: true
}
```

**Responsibilities:**
- Display input field for character name
- Display textarea for character background
- Display toggle for auto-update history feature
- Show tooltip/hint explaining auto-update feature
- Auto-save to localStorage on change
- Load from localStorage on mount
- Provide auto-scrolling for background textarea

#### ChatInterface Component
Displays the conversation between user and AI agents.

```typescript
interface ChatInterfaceProps {
  messages: Message[]
  onSendMessage: (query: string) => void
  isProcessing: boolean
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}
```

**Responsibilities:**
- Display message history in chat format
- Auto-scroll to latest message
- Render markdown content as formatted HTML
- Show loading indicator during processing
- Handle message input and submission

#### PromptInput Component
Handles user query input.

```typescript
interface PromptInputProps {
  onSubmit: (query: string) => void
  disabled: boolean
}
```

**Responsibilities:**
- Text input for roleplay queries
- Submit button with hover effects
- Disable during processing
- Clear input after submission

### Service Layer

#### AgentPipelineService
Orchestrates the three-agent workflow.

```typescript
interface AgentPipelineService {
  processQuery(
    query: string,
    character: CharacterProfile,
    contextFiles: ContextFiles
  ): Promise<AgentResponse>
}

interface AgentResponse {
  research: string
  planning: string
  implementation: string
  formatted: string
  historySummary?: string  // Generated summary to append to character history
}

interface ContextFiles {
  commands: string
  rules: string
  carBrands: string
}
```

**Responsibilities:**
- Load context files
- Execute agents in sequence
- Pass outputs between agents
- Generate history summary if autoUpdateHistory is enabled
- Append history summary to character background if enabled
- Handle errors and retries
- Return formatted final response

#### HistorySummaryService
Generates concise summaries of roleplay activities.

```typescript
interface HistorySummaryService {
  generateSummary(
    query: string,
    characterName: string,
    characterBackground: string,
    implementationOutput: string
  ): Promise<string>
}
```

**Responsibilities:**
- Call LLM with history summary prompt
- Generate 1-2 sentence activity summary
- Return summary in past tense
- Handle errors gracefully

#### LLMService
Handles communication with Gemini API.

```typescript
interface LLMService {
  generateCompletion(
    systemPrompt: string,
    userPrompt: string,
    temperature?: number
  ): Promise<string>
}
```

**Responsibilities:**
- Manage API authentication
- Send requests to Gemini API
- Handle rate limiting
- Parse responses
- Error handling and retries

#### StorageService
Manages browser localStorage operations.

```typescript
interface StorageService {
  saveCharacter(profile: CharacterProfile): void
  loadCharacter(): CharacterProfile | null
  saveMessages(messages: Message[]): void
  loadMessages(): Message[]
  clearAll(): void
}
```

**Responsibilities:**
- Serialize/deserialize data
- Handle localStorage errors
- Provide fallback for quota exceeded
- Clear old data

### Agent Prompts

#### Research Agent Prompt Template
```
You are a research agent for a GTA:World roleplay assistant. Your task is to conduct thorough research on real-world activities and provide accurate, detailed information.

User Query: {query}

Instructions:
1. Research the requested activity using authoritative sources
2. For law enforcement queries, prioritize LAPD manuals and official procedures. Note: They may be from LASD, FBI, or their real life equivalents.
3. Include practical details about how the activity is performed
4. Note any equipment, terminology, or procedures involved
5. Keep information factual and grounded in reality

Provide comprehensive research that can be adapted for roleplay purposes.
```

#### Planning Agent Prompt Template
```
You are a planning agent for a GTA:World roleplay assistant. Your task is to adapt research findings to a specific character's background and attributes.

Character Name: {characterName}
Character Background: {characterBackground}

Research Results: {researchResults}

Instructions:
1. Analyze the character's background for relevant attributes, limitations, or experiences
2. Adapt the research to fit the character's specific situation
3. Consider physical limitations, personality traits, and past experiences
4. Identify how the character would uniquely approach this activity
5. Note any character-specific challenges or advantages

Provide adapted guidance that is personalized for this specific character.
```

#### Implementation Agent Prompt Template
```
You are an implementation agent for a GTA:World roleplay assistant. Your task is to generate formatted roleplay suggestions that comply with server rules.

Character Name: {characterName}
Adapted Research: {adaptedResearch}

Context Files:
- GTA:W Commands: {commands}
- GTA:W Rules: {rules}
- Car Brand Mappings: {carBrands}

Instructions:
1. Generate suggestions in phases with scenarios, emotes, dialogue, and follow-up development
2. Use /me for "show, not tell" actions (avoid metagaming information)
3. Use /do for third-person descriptions
4. Use /my for possessive descriptions
5. Replace real-world brands with GTA equivalents (Apple → iFruit, etc.)
6. Check for potential rule violations and include warnings if needed
7. Format output with clear sections and bullet points

Output Format:
Phase: [Phase Name]
Scenario: [Scenario description]
Suggested emotes:
- /me [action description]
Suggested dialogue:
- "[dialogue]"
Suggested follow-up development:
- [character development notes]

Generate comprehensive, rule-compliant roleplay suggestions.
```

#### History Summary Agent Prompt Template
```
You are a history summary agent for a GTA:World roleplay assistant. Your task is to generate a concise summary of a roleplay activity that can be appended to a character's background.

Character Name: {characterName}
Current Background: {characterBackground}
User Query: {query}
Roleplay Suggestions Generated: {implementationOutput}

Instructions:
1. Create a brief 1-2 sentence summary of the activity the character performed
2. Write in past tense as if the character has completed this activity
3. Focus on key details that would inform future roleplay
4. Keep it concise - this will be appended to the character's background
5. Do not repeat information already in the background
6. Use the character's name

Example Output:
"{characterName} recently worked as a garbage collector, operating a Trashmaster truck and dealing with heavy lifting despite ongoing back pain."

Generate a concise history summary.
```

## Data Models

### CharacterProfile
```typescript
interface CharacterProfile {
  name: string              // Character's full name
  background: string        // Character's backstory and attributes
  autoUpdateHistory: boolean // Whether to auto-append activity summaries (default: true)
}
```

Stored in localStorage as JSON under key `rp-assist-character`.

**Auto-Update History Feature:**
When enabled (default), the system automatically appends a brief summary of each roleplay activity to the character's background. This builds up context over time, allowing the Planning Agent to reference past activities in future suggestions. Users can disable this feature via a toggle in the UI.

### Message
```typescript
interface Message {
  id: string           // Unique identifier (UUID)
  role: 'user' | 'assistant'
  content: string      // Message text (markdown for assistant)
  timestamp: Date      // When message was created
}
```

Stored in localStorage as JSON array under key `rp-assist-messages`.

### AgentContext
```typescript
interface AgentContext {
  query: string
  character: CharacterProfile
  commands: string      // Content of gta-w_cmds_list.md
  rules: string         // Content of gta-w_server_rules.md
  carBrands: string     // Content of gta-w_car_brands.md
}
```

Passed through the agent pipeline, not persisted.

### AgentStageResult
```typescript
interface AgentStageResult {
  stage: 'research' | 'planning' | 'implementation'
  output: string
  timestamp: Date
}
```

Intermediate results during pipeline execution, not persisted.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Character data persistence
*For any* character profile data (name or background), when stored to localStorage, reading from localStorage should return the same value.
**Validates: Requirements 1.1, 1.3, 2.1, 2.4**

### Property 2: Character data round-trip
*For any* character profile data, storing it then reloading the browser should retrieve the same data.
**Validates: Requirements 1.2, 2.2**

### Property 3: Auto-scrolling behavior
*For any* scrollable container (character background textarea or chat interface), when content exceeds the visible area, the container should provide scrolling functionality.
**Validates: Requirements 2.3, 4.4**

### Property 4: Message display
*For any* user query submitted, the query should appear as a message in the chat interface.
**Validates: Requirements 3.1**

### Property 5: Agent pipeline execution order
*For any* submitted query, the agent pipeline should execute agents in the sequence: Research → Planning → Implementation.
**Validates: Requirements 3.2**

### Property 6: Agent pipeline data flow
*For any* query and character context, each agent in the pipeline should receive the user query and character context as inputs.
**Validates: Requirements 3.3**

### Property 7: Result display
*For any* completed agent pipeline execution, the formatted results should appear in the chat interface.
**Validates: Requirements 3.4**

### Property 8: Latest message visibility
*For any* new message added to the chat, the interface should automatically scroll to show the latest message.
**Validates: Requirements 3.5**

### Property 9: Output format structure
*For any* Implementation Agent output, the formatted text should contain distinct sections for phases, scenarios, suggested emotes, suggested dialogue, and follow-up development.
**Validates: Requirements 4.1**

### Property 10: Markdown rendering
*For any* markdown-formatted response, rendering should produce properly formatted HTML output.
**Validates: Requirements 4.2**

### Property 11: Emote command syntax
*For any* emote suggestion in the output, it should include valid command syntax (/me, /my, or /do).
**Validates: Requirements 4.3**

### Property 12: Planning Agent receives character background
*For any* Planning Agent execution, the agent should receive and analyze the stored character background.
**Validates: Requirements 6.1**

### Property 13: Physical limitations incorporation
*For any* character background mentioning physical limitations, the Planning Agent output should reference those limitations.
**Validates: Requirements 6.3**

### Property 14: Third-person /do emotes
*For any* /do emote generated, the text should use third-person perspective (third-person pronouns and grammar).
**Validates: Requirements 7.3**

### Property 15: Valid command usage
*For any* emote command generated, the command should exist in the GTA:World command list.
**Validates: Requirements 7.4**

### Property 16: Rule violation warnings
*For any* query that might result in rule violations, the Implementation Agent output should include a warning.
**Validates: Requirements 8.1**

### Property 17: Warning completeness
*For any* warning issued, the warning should explain which rule might be violated and provide guidance on compliance.
**Validates: Requirements 8.2, 8.3**

### Property 18: No warnings for compliant queries
*For any* query that is compliant with all rules, the Implementation Agent output should not include warnings.
**Validates: Requirements 8.4**

### Property 19: Brand name replacement
*For any* Implementation Agent output containing real-world brand names, those brands should be replaced with GTA universe equivalents according to the brand mapping.
**Validates: Requirements 9.1, 9.2**

### Property 20: Clickable element interactions
*For any* clickable element, hovering should display hover effects, shadows, and change the cursor to a pointer.
**Validates: Requirements 10.3**

### Property 21: Button visual feedback
*For any* button element, hover and active states should trigger visual feedback effects.
**Validates: Requirements 10.4**

### Property 22: History summary generation
*For any* processed query when auto-update history is enabled, a concise activity summary should be generated.
**Validates: Requirements 11.1**

### Property 23: History summary appending
*For any* generated history summary, the summary should be appended to the character background.
**Validates: Requirements 11.2**

### Property 24: Updated background persistence
*For any* character background updated with history, the updated background should be persisted to localStorage.
**Validates: Requirements 11.3**

### Property 25: Auto-update disabled behavior
*For any* processed query when auto-update history is disabled, no activity summary should be appended to the character background.
**Validates: Requirements 11.4**

## Error Handling

### Client-Side Errors

**localStorage Quota Exceeded**
- Detect quota exceeded errors when saving data
- Display user-friendly message explaining the issue
- Offer option to clear old message history
- Preserve character profile data as priority

**Network Errors**
- Detect failed API calls to Gemini
- Display error message in chat interface
- Offer retry button
- Log errors for debugging

**Invalid Character Data**
- Validate character name is not empty before processing
- Validate character background doesn't exceed reasonable length (10,000 characters)
- Display validation errors inline

**Markdown Rendering Errors**
- Catch markdown parsing exceptions
- Fall back to plain text display
- Log errors for debugging

### Agent Pipeline Errors

**Research Agent Failures**
- Timeout after 30 seconds
- Retry once on failure
- If both attempts fail, return generic research guidance
- Log failure for monitoring

**Planning Agent Failures**
- Timeout after 20 seconds
- Retry once on failure
- If both attempts fail, skip personalization and use research directly
- Log failure for monitoring

**Implementation Agent Failures**
- Timeout after 30 seconds
- Retry once on failure
- If both attempts fail, display error message to user
- Do not save failed response to chat history

**Context File Loading Errors**
- Detect missing context files at startup
- Display warning to user
- Continue with degraded functionality
- Log missing files

### LLM Service Errors

**API Authentication Errors**
- Detect invalid API key
- Display configuration error to user
- Provide link to setup instructions

**Rate Limiting**
- Detect 429 status codes
- Implement exponential backoff (1s, 2s, 4s)
- Display "Please wait" message to user
- Retry up to 3 times

**Invalid Responses**
- Validate response format from LLM
- If invalid, retry once
- If still invalid, display error to user

**Token Limit Exceeded**
- Detect token limit errors
- Truncate character background if too long
- Retry with truncated input
- Warn user about truncation

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples and edge cases using Vitest:

**Component Tests**
- CharacterProfile component renders correctly
- CharacterProfile saves to localStorage on change
- ChatInterface displays messages in correct order
- ChatInterface renders markdown correctly
- PromptInput disables during processing
- PromptInput clears after submission

**Service Tests**
- StorageService handles quota exceeded errors
- StorageService serializes/deserializes correctly
- AgentPipelineService executes agents in order
- AgentPipelineService handles agent failures
- LLMService retries on network errors
- LLMService handles rate limiting

**Edge Cases**
- Empty character name handling
- Empty character background handling (Requirement 6.4)
- Very long character backgrounds
- Special characters in character data
- Specific brand replacements: "Apple" → "iFruit" (Requirement 9.3)
- Specific brand replacements: "Dodge Charger" → "Buffalo" (Requirement 9.4)
- Initial application load with no stored data (Requirement 1.4)
- Gradient background is present (Requirement 10.2)
- Auto-update history enabled by default on first load (Requirement 11.6)
- Tooltip/hint displayed for auto-update history toggle (Requirement 11.5)

### Property-Based Testing

Property-based tests will verify universal properties using fast-check (JavaScript PBT library). Each test will run a minimum of 100 iterations with randomly generated inputs.

**Testing Library**: fast-check (https://github.com/dubzzz/fast-check)

**Configuration**: Each property test will be configured to run 100+ iterations to ensure comprehensive coverage across the input space.

**Test Tagging**: Each property-based test will include a comment tag in this format:
```typescript
// Feature: rp-assist-app, Property 1: Character data persistence
```

**Property Test Coverage**:
- Property 1: Character data persistence (Requirements 1.1, 1.3, 2.1, 2.4)
- Property 2: Character data round-trip (Requirements 1.2, 2.2)
- Property 3: Auto-scrolling behavior (Requirements 2.3, 4.4)
- Property 4: Message display (Requirements 3.1)
- Property 5: Agent pipeline execution order (Requirements 3.2)
- Property 6: Agent pipeline data flow (Requirements 3.3)
- Property 7: Result display (Requirements 3.4)
- Property 8: Latest message visibility (Requirements 3.5)
- Property 9: Output format structure (Requirements 4.1)
- Property 10: Markdown rendering (Requirements 4.2)
- Property 11: Emote command syntax (Requirements 4.3)
- Property 12: Planning Agent receives character background (Requirements 6.1)
- Property 13: Physical limitations incorporation (Requirements 6.3)
- Property 14: Third-person /do emotes (Requirements 7.3)
- Property 15: Valid command usage (Requirements 7.4)
- Property 16: Rule violation warnings (Requirements 8.1)
- Property 17: Warning completeness (Requirements 8.2, 8.3)
- Property 18: No warnings for compliant queries (Requirements 8.4)
- Property 19: Brand name replacement (Requirements 9.1, 9.2)
- Property 20: Clickable element interactions (Requirements 10.3)
- Property 21: Button visual feedback (Requirements 10.4)
- Property 22: History summary generation (Requirements 11.1)
- Property 23: History summary appending (Requirements 11.2)
- Property 24: Updated background persistence (Requirements 11.3)
- Property 25: Auto-update disabled behavior (Requirements 11.4)

**Generator Strategy**:
- Character names: Generate realistic names with various lengths and character sets
- Character backgrounds: Generate text of varying lengths (0-10000 characters)
- Queries: Generate roleplay queries with different activities and scenarios
- Brand names: Generate text containing known real-world brands from the mapping file
- Rule-violating queries: Generate queries with keywords that might trigger rule violations

### Integration Testing

Integration tests will verify the complete user workflows:

**End-to-End Workflows**
- User creates character profile → submits query → receives formatted response
- User with existing character data → reloads page → data persists
- User submits query with rule violation → receives warning
- User submits query mentioning real brands → brands are replaced

**Agent Pipeline Integration**
- Research → Planning → Implementation flow with real LLM calls (using test API key)
- Context files are loaded and passed to agents correctly
- Agent outputs are formatted and displayed correctly

### Manual Testing

Manual testing will cover subjective quality aspects:

**UI/UX Testing**
- Visual design matches requirements (modern, bold fonts, gradients)
- Hover effects and animations feel smooth
- Chat interface is intuitive and easy to use
- Auto-scrolling works naturally

**Agent Output Quality**
- Research Agent provides relevant, accurate information
- Planning Agent personalizes suggestions appropriately
- Implementation Agent generates realistic, rule-compliant emotes
- Warnings are helpful and actionable

**GTA:W Compliance**
- Emotes follow "show, not tell" principle
- /do emotes use third-person correctly
- Brand replacements are accurate
- Rule warnings are appropriate

## Security Considerations

**API Key Protection**
- Store Gemini API key in environment variables
- Never expose API key in client-side code
- Use server-side API routes for LLM calls

**Input Validation**
- Sanitize user inputs before sending to LLM
- Limit character background length to prevent abuse
- Validate query length to prevent excessive API costs

**XSS Prevention**
- Sanitize markdown rendering to prevent XSS attacks
- Use DOMPurify or similar library for HTML sanitization
- Escape user-generated content in chat display

**Rate Limiting**
- Implement client-side rate limiting (max 10 queries per minute)
- Track query count in localStorage
- Display warning when approaching limit

**Data Privacy**
- Character data stored only in browser localStorage
- No server-side storage of character information
- Clear privacy policy about data usage

## Performance Considerations

**LLM Response Times**
- Research Agent: ~10-15 seconds
- Planning Agent: ~5-10 seconds
- Implementation Agent: ~10-15 seconds
- Total pipeline: ~25-40 seconds

**Optimization Strategies**
- Show loading indicators during processing
- Stream responses if Gemini API supports it
- Cache context files in memory after first load
- Debounce character profile saves (500ms)

**Bundle Size**
- Lazy load markdown rendering library
- Code split agent pipeline service
- Optimize Tailwind CSS (purge unused styles)
- Target bundle size: <200KB gzipped

**localStorage Management**
- Limit message history to last 50 messages
- Implement automatic cleanup of old messages
- Warn user when approaching quota limit

## Deployment

**Environment Variables**
```
GEMINI_API_KEY=<api-key>
VITE_APP_ENV=production
```

**Build Process**
1. Run `pnpm build` to create production bundle
2. Output to `dist/` directory
3. Deploy to Cloudflare Pages

**Cloudflare Pages Configuration**
- Build command: `pnpm build`
- Build output directory: `dist`
- Node version: 18+
- Environment variables set in Cloudflare dashboard

**Monitoring**
- Track LLM API usage and costs
- Monitor error rates for agent failures
- Track average response times
- Log client-side errors to console (development) or error tracking service (production)
