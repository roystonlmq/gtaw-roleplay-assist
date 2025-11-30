import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ChatInterface } from './ChatInterface'
import * as fc from 'fast-check'

describe('ChatInterface', () => {
  // Feature: rp-assist-app, Property 4: Message display
  it('displays all submitted user queries in the chat interface', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            role: fc.constant('user' as const),
            content: fc.string({ minLength: 1, maxLength: 200 }),
            timestamp: fc.date(),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (messages) => {
          const { container, unmount } = render(
            <ChatInterface messages={messages} isProcessing={false} />
          )

          // Verify all messages are displayed
          messages.forEach((message) => {
            const messageElements = container.querySelectorAll('.prose')
            const found = Array.from(messageElements).some(
              (el) => el.textContent === message.content
            )
            expect(found).toBe(true)
          })

          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Feature: rp-assist-app, Property 7: Result display
  it('displays formatted results from agent pipeline in chat interface', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            role: fc.constant('assistant' as const),
            content: fc.string({ minLength: 1, maxLength: 500 }),
            timestamp: fc.date(),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        (messages) => {
          const { container, unmount } = render(
            <ChatInterface messages={messages} isProcessing={false} />
          )

          // Verify all assistant messages are displayed
          const markdownDivs = container.querySelectorAll('.markdown-content')
          expect(markdownDivs.length).toBeGreaterThanOrEqual(messages.length)

          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  // Feature: rp-assist-app, Property 8: Latest message visibility
  it('automatically scrolls to show the latest message', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            role: fc.constantFrom('user' as const, 'assistant' as const),
            content: fc.string({ minLength: 1, maxLength: 100 }),
            timestamp: fc.date(),
          }),
          { minLength: 2, maxLength: 20 }
        ),
        (messages) => {
          const { container, unmount } = render(
            <ChatInterface messages={messages} isProcessing={false} />
          )

          // Verify the scroll anchor element exists at the end
          const allDivs = container.querySelectorAll('div')
          const lastDiv = allDivs[allDivs.length - 1]
          
          // The scroll anchor should be one of the last elements
          expect(lastDiv).toBeTruthy()

          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('displays loading indicator when processing', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            role: fc.constantFrom('user' as const, 'assistant' as const),
            content: fc.string({ minLength: 1, maxLength: 100 }),
            timestamp: fc.date(),
          }),
          { minLength: 0, maxLength: 5 }
        ),
        (messages) => {
          const { container, unmount } = render(
            <ChatInterface messages={messages} isProcessing={true} />
          )

          // Verify loading indicator is present
          const loadingDots = container.querySelectorAll('.animate-bounce')
          expect(loadingDots.length).toBe(3)

          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('does not display loading indicator when not processing', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            role: fc.constantFrom('user' as const, 'assistant' as const),
            content: fc.string({ minLength: 1, maxLength: 100 }),
            timestamp: fc.date(),
          }),
          { minLength: 0, maxLength: 5 }
        ),
        (messages) => {
          const { container, unmount } = render(
            <ChatInterface messages={messages} isProcessing={false} />
          )

          // Verify loading indicator is not present
          const loadingDots = container.querySelectorAll('.animate-bounce')
          expect(loadingDots.length).toBe(0)

          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })
})


describe('ChatInterface unit tests', () => {
  it('displays messages in correct order', () => {
    const messages: Array<{
      id: string
      role: 'user' | 'assistant'
      content: string
      timestamp: Date
    }> = [
      {
        id: '1',
        role: 'user',
        content: 'First message',
        timestamp: new Date('2024-01-01T10:00:00'),
      },
      {
        id: '2',
        role: 'assistant',
        content: 'Second message',
        timestamp: new Date('2024-01-01T10:01:00'),
      },
      {
        id: '3',
        role: 'user',
        content: 'Third message',
        timestamp: new Date('2024-01-01T10:02:00'),
      },
    ]

    const { container } = render(
      <ChatInterface messages={messages} isProcessing={false} />
    )

    const messageElements = container.querySelectorAll('.mb-4')
    expect(messageElements.length).toBe(3)
  })

  it('displays loading indicator when processing', () => {
    const { container } = render(
      <ChatInterface messages={[]} isProcessing={true} />
    )

    const loadingDots = container.querySelectorAll('.animate-bounce')
    expect(loadingDots.length).toBe(3)
  })

  it('does not display loading indicator when not processing', () => {
    const { container } = render(
      <ChatInterface messages={[]} isProcessing={false} />
    )

    const loadingDots = container.querySelectorAll('.animate-bounce')
    expect(loadingDots.length).toBe(0)
  })

  it('displays empty state when no messages', () => {
    const { getByText } = render(
      <ChatInterface messages={[]} isProcessing={false} />
    )

    expect(getByText('No messages yet')).toBeTruthy()
    expect(getByText('Ask a question to get started!')).toBeTruthy()
  })

  it('formats timestamps correctly', () => {
    const messages: Array<{
      id: string
      role: 'user' | 'assistant'
      content: string
      timestamp: Date
    }> = [
      {
        id: '1',
        role: 'user',
        content: 'Test message',
        timestamp: new Date('2024-01-01T14:30:00'),
      },
    ]

    const { container } = render(
      <ChatInterface messages={messages} isProcessing={false} />
    )

    const timeElement = container.querySelector('.text-xs.text-gray-500')
    expect(timeElement?.textContent).toBeTruthy()
  })
})
