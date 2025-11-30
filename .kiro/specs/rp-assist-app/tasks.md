# Implementation Plan

- [x] 1. Set up project structure and core services
  - Create directory structure for components, services, and types
  - Set up TypeScript interfaces for CharacterProfile, Message, AgentResponse
  - Install fast-check for property-based testing
  - Create context files loader utility
  - _Requirements: All requirements depend on this foundation_

- [x] 2. Implement StorageService for localStorage management
  - Write StorageService with save/load methods for character profile
  - Write StorageService methods for message history
  - Implement error handling for quota exceeded
  - Implement serialization/deserialization with validation
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.4_

- [x] 2.1 Write property test for character data persistence
  - **Property 1: Character data persistence**
  - **Validates: Requirements 1.1, 1.3, 2.1, 2.4**

- [x] 2.2 Write property test for character data round-trip
  - **Property 2: Character data round-trip**
  - **Validates: Requirements 1.2, 2.2**

- [x] 2.3 Write unit tests for StorageService edge cases
  - Test quota exceeded handling
  - Test invalid JSON handling
  - Test empty data handling
  - _Requirements: 1.1, 1.2, 2.1, 2.2_

- [x] 3. Implement LLMService for Gemini API integration
  - Create LLMService with generateCompletion method
  - Implement API authentication with environment variables
  - Add retry logic with exponential backoff
  - Implement rate limiting detection and handling
  - Add timeout handling (30 seconds)
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 9.1, 9.2_

- [x] 3.1 Write unit tests for LLMService error handling
  - Test retry logic
  - Test rate limiting
  - Test timeout handling
  - Test authentication errors
  - _Requirements: 5.1_

- [x] 4. Implement agent prompt templates
  - Create Research Agent prompt template with context injection
  - Create Planning Agent prompt template with character context
  - Create Implementation Agent prompt template with rules and commands
  - Create History Summary Agent prompt template
  - _Requirements: 5.1, 5.2, 5.3, 6.1, 6.2, 6.3, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 9.1, 9.2, 11.1_

- [x] 5. Implement HistorySummaryService
  - Create HistorySummaryService with generateSummary method
  - Implement LLM call with history summary prompt
  - Add error handling and fallback
  - _Requirements: 11.1_

- [x] 5.1 Write property test for history summary generation
  - **Property 22: History summary generation**
  - **Validates: Requirements 11.1**

- [x] 6. Implement AgentPipelineService
  - Create AgentPipelineService with processQuery method
  - Implement sequential execution: Research → Planning → Implementation
  - Add context file loading and passing
  - Implement history summary generation when enabled
  - Add error handling for each agent stage
  - Implement retry logic for failed agents
  - _Requirements: 3.2, 3.3, 5.1, 6.1, 11.1, 11.2_

- [x] 6.1 Write property test for agent pipeline execution order
  - **Property 5: Agent pipeline execution order**
  - **Validates: Requirements 3.2**

- [x] 6.2 Write property test for agent pipeline data flow
  - **Property 6: Agent pipeline data flow**
  - **Validates: Requirements 3.3**

- [x] 6.3 Write property test for Planning Agent receives character background
  - **Property 12: Planning Agent receives character background**
  - **Validates: Requirements 6.1**

- [x] 6.4 Write unit tests for AgentPipelineService error handling
  - Test Research Agent failure and retry
  - Test Planning Agent failure and fallback
  - Test Implementation Agent failure
  - Test context file loading errors
  - _Requirements: 3.2, 3.3_

- [x] 7. Implement CharacterProfile component
  - Create CharacterProfile component with name input field
  - Add background textarea with auto-scrolling
  - Add auto-update history toggle with default enabled
  - Add tooltip/hint for auto-update history feature
  - Implement auto-save to localStorage on change (debounced 500ms)
  - Load character data from localStorage on mount
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 11.4, 11.5, 11.6_

- [x] 7.1 Write property test for auto-scrolling behavior
  - **Property 3: Auto-scrolling behavior**
  - **Validates: Requirements 2.3, 4.4**

- [x] 7.2 Write property test for history summary appending
  - **Property 23: History summary appending**
  - **Validates: Requirements 11.2**

- [x] 7.3 Write property test for updated background persistence
  - **Property 24: Updated background persistence**
  - **Validates: Requirements 11.3**

- [x] 7.4 Write property test for auto-update disabled behavior
  - **Property 25: Auto-update disabled behavior**
  - **Validates: Requirements 11.4**

- [x] 7.5 Write unit tests for CharacterProfile component
  - Test component renders correctly
  - Test auto-save debouncing
  - Test localStorage loading on mount
  - Test empty initial state (Requirement 1.4)
  - Test auto-update history default enabled (Requirement 11.6)
  - Test tooltip display (Requirement 11.5)
  - _Requirements: 1.1, 1.2, 1.4, 11.5, 11.6_

- [x] 8. Implement PromptInput component
  - Create PromptInput component with text input
  - Add submit button with hover effects and shadows
  - Implement disabled state during processing
  - Clear input after submission
  - Add cursor pointer on hover
  - _Requirements: 3.1, 10.3, 10.4_

- [x] 8.1 Write unit tests for PromptInput component
  - Test input clearing after submission
  - Test disabled state
  - Test submit button functionality
  - _Requirements: 3.1_

- [x] 9. Implement Message display and markdown rendering
  - Install and configure markdown rendering library (with DOMPurify for XSS prevention)
  - Create Message component to display individual messages
  - Implement markdown to HTML conversion
  - Add styling for formatted text (bullet points, bold, etc.)
  - _Requirements: 4.2_

- [x] 9.1 Write property test for markdown rendering
  - **Property 10: Markdown rendering**
  - **Validates: Requirements 4.2**

- [x] 9.2 Write unit tests for markdown rendering edge cases
  - Test XSS prevention
  - Test invalid markdown handling
  - Test special characters
  - _Requirements: 4.2_

- [x] 10. Implement ChatInterface component
  - Create ChatInterface component with message list
  - Implement auto-scroll to latest message
  - Add loading indicator during processing
  - Display messages in chat format with timestamps
  - Integrate Message component for rendering
  - _Requirements: 3.1, 3.4, 3.5, 4.2_

- [x] 10.1 Write property test for message display
  - **Property 4: Message display**
  - **Validates: Requirements 3.1**

- [x] 10.2 Write property test for result display
  - **Property 7: Result display**
  - **Validates: Requirements 3.4**

- [x] 10.3 Write property test for latest message visibility
  - **Property 8: Latest message visibility**
  - **Validates: Requirements 3.5**

- [x] 10.4 Write unit tests for ChatInterface component
  - Test message ordering
  - Test loading indicator display
  - Test timestamp formatting
  - _Requirements: 3.1, 3.4, 3.5_

- [x] 11. Implement output format validation
  - Create utility to validate Implementation Agent output structure
  - Check for required sections: phases, scenarios, emotes, dialogue, follow-up
  - Validate emote command syntax (/me, /my, /do)
  - Validate /do emotes use third-person
  - _Requirements: 4.1, 4.3, 7.3, 7.4_

- [x] 11.1 Write property test for output format structure
  - **Property 9: Output format structure**
  - **Validates: Requirements 4.1**

- [x] 11.2 Write property test for emote command syntax
  - **Property 11: Emote command syntax**
  - **Validates: Requirements 4.3**

- [x] 11.3 Write property test for third-person /do emotes
  - **Property 14: Third-person /do emotes**
  - **Validates: Requirements 7.3**

- [x] 11.4 Write property test for valid command usage
  - **Property 15: Valid command usage**
  - **Validates: Requirements 7.4**

- [x] 12. Implement brand name replacement validation
  - Create utility to check for real-world brand names in output
  - Load car brand mappings from gta-w_car_brands.md
  - Create brand replacement validator
  - Add common brand mappings (Apple → iFruit, etc.)
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [x] 12.1 Write property test for brand name replacement
  - **Property 19: Brand name replacement**
  - **Validates: Requirements 9.1, 9.2**

- [x] 12.2 Write unit tests for specific brand replacements
  - Test "Apple" → "iFruit" (Requirement 9.3)
  - Test "Dodge Charger" → "Buffalo" (Requirement 9.4)
  - Test other common brands
  - _Requirements: 9.3, 9.4_

- [x] 13. Implement rule violation detection
  - Create utility to detect potential rule violations in queries
  - Load server rules from gta-w_server_rules.md
  - Implement keyword-based detection for common violations
  - Add warning generation logic
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 13.1 Write property test for rule violation warnings
  - **Property 16: Rule violation warnings**
  - **Validates: Requirements 8.1**

- [x] 13.2 Write property test for warning completeness
  - **Property 17: Warning completeness**
  - **Validates: Requirements 8.2, 8.3**

- [x] 13.3 Write property test for no warnings on compliant queries
  - **Property 18: No warnings for compliant queries**
  - **Validates: Requirements 8.4**

- [x] 14. Implement character background analysis
  - Create utility to extract physical limitations from character background
  - Implement keyword detection for limitations (pain, injury, disability, etc.)
  - Add validation that Planning Agent output references limitations
  - _Requirements: 6.3_

- [x] 14.1 Write property test for physical limitations incorporation
  - **Property 13: Physical limitations incorporation**
  - **Validates: Requirements 6.3**

- [x] 14.2 Write unit test for empty character background handling
  - Test Planning Agent with no background (Requirement 6.4)
  - Verify generic suggestions are generated
  - _Requirements: 6.4_

- [x] 15. Implement main application page
  - Create main route component integrating all components
  - Wire up CharacterProfile, ChatInterface, and PromptInput
  - Implement query submission flow
  - Connect AgentPipelineService to UI
  - Handle loading states and errors
  - Display error messages in chat interface
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 15.1 Write integration tests for complete user workflow
  - Test character creation → query submission → response display
  - Test character data persistence across page reload
  - Test auto-update history flow
  - _Requirements: 1.2, 2.2, 3.1, 3.4, 11.2, 11.3_

- [x] 16. Implement UI styling and design
  - Apply Tailwind CSS with gradient background
  - Style with modern, bold, clear typography
  - Add hover effects to all clickable elements
  - Add shadows and highlights to buttons
  - Implement cursor pointer on hover for clickable elements
  - Style chat interface with proper spacing and readability
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 16.1 Write property test for clickable element interactions
  - **Property 20: Clickable element interactions**
  - **Validates: Requirements 10.3**

- [x] 16.2 Write property test for button visual feedback
  - **Property 21: Button visual feedback**
  - **Validates: Requirements 10.4**

- [x] 16.3 Write unit test for gradient background
  - Test gradient background is present (Requirement 10.2)
  - _Requirements: 10.2_

- [x] 17. Implement environment configuration
  - Set up environment variables for Gemini API key
  - Create .env.example file with required variables
  - Add environment variable validation on startup
  - Configure Vite to handle environment variables
  - _Requirements: All requirements using LLM_

- [x] 18. Add error handling and user feedback
  - Implement error display in chat interface
  - Add retry buttons for failed requests
  - Show user-friendly error messages
  - Implement localStorage quota exceeded handling
  - Add network error detection and messaging
  - _Requirements: All requirements_

- [x] 18.1 Write unit tests for error handling
  - Test localStorage quota exceeded
  - Test network errors
  - Test LLM API errors
  - Test invalid responses
  - _Requirements: All requirements_

- [x] 19. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 20. Add performance optimizations
  - Implement debouncing for character profile saves (500ms)
  - Add lazy loading for markdown rendering library
  - Implement message history limit (50 messages)
  - Add automatic cleanup of old messages
  - Optimize bundle size with code splitting
  - _Requirements: 1.3, 2.4_

- [x] 21. Create deployment configuration
  - Configure wrangler.jsonc for Cloudflare Pages
  - Set up build scripts in package.json
  - Create deployment documentation
  - Configure environment variables in Cloudflare dashboard
  - _Requirements: All requirements_

- [x] 22. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
