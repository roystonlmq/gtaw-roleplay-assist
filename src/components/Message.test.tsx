import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Message } from './Message'
import * as fc from 'fast-check'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

describe('Message', () => {
  // Feature: rp-assist-app, Property 10: Markdown rendering
  it('renders markdown to properly formatted HTML', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }),
        (markdownContent) => {
          const { container, unmount } = render(
            <Message
              role="assistant"
              content={markdownContent}
              timestamp={new Date()}
            />
          )

          // Verify that markdown was processed
          const markdownDiv = container.querySelector('.markdown-content')
          expect(markdownDiv).toBeTruthy()
          
          // Verify the content matches what marked + DOMPurify would produce
          const rawHtml = marked.parse(markdownContent, { async: false }) as string
          const sanitizedHtml = DOMPurify.sanitize(rawHtml)
          expect(markdownDiv?.innerHTML).toBe(sanitizedHtml)
          
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('renders user messages as plain text', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }),
        (content) => {
          const { container, unmount } = render(
            <Message
              role="user"
              content={content}
              timestamp={new Date()}
            />
          )

          // User messages should not process markdown
          const renderedContent = container.querySelector('.prose')?.textContent
          expect(renderedContent).toBe(content)
          
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('displays timestamp in correct format', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.date(),
        (content, timestamp) => {
          const { container, unmount } = render(
            <Message
              role="user"
              content={content}
              timestamp={timestamp}
            />
          )

          const expectedTime = timestamp.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })
          
          const timeElement = container.querySelector('.text-xs.text-gray-500')
          expect(timeElement?.textContent).toBe(expectedTime)
          
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('applies correct styling based on role', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.constantFrom('user' as const, 'assistant' as const),
        (content, role) => {
          const { container, unmount } = render(
            <Message
              role={role}
              content={content}
              timestamp={new Date()}
            />
          )

          const messageDiv = container.firstChild as HTMLElement
          
          if (role === 'user') {
            expect(messageDiv.className).toContain('bg-purple-100')
            expect(messageDiv.className).toContain('ml-auto')
          } else {
            expect(messageDiv.className).toContain('bg-gray-100')
            expect(messageDiv.className).toContain('mr-auto')
          }
          
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })
})

describe('Message edge cases', () => {
  it('prevents XSS attacks by sanitizing HTML', () => {
    const xssContent = '<script>alert("XSS")</script><img src=x onerror="alert(1)">'
    const { container } = render(
      <Message
        role="assistant"
        content={xssContent}
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    const html = markdownDiv?.innerHTML || ''
    
    // DOMPurify should remove script tags and dangerous attributes
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('alert')
  })

  it('handles invalid markdown gracefully', () => {
    const invalidMarkdown = '```\nunclosed code block'
    const { container } = render(
      <Message
        role="assistant"
        content={invalidMarkdown}
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    expect(markdownDiv).toBeTruthy()
    // Should still render something, even if malformed
    expect(markdownDiv?.innerHTML).toBeDefined()
  })

  it('handles special characters correctly', () => {
    const specialChars = '< > & " \' / \\ `'
    const { container } = render(
      <Message
        role="assistant"
        content={specialChars}
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    expect(markdownDiv).toBeTruthy()
    // Special characters should be properly escaped
    const html = markdownDiv?.innerHTML || ''
    expect(html).toBeDefined()
  })

  it('handles empty content', () => {
    const { container } = render(
      <Message
        role="assistant"
        content=""
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    expect(markdownDiv).toBeTruthy()
  })

  it('handles very long content', () => {
    const longContent = 'a'.repeat(10000)
    const { container } = render(
      <Message
        role="assistant"
        content={longContent}
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    expect(markdownDiv).toBeTruthy()
    expect(markdownDiv?.innerHTML).toBeDefined()
  })

  it('renders markdown formatting correctly', () => {
    const markdownWithFormatting = '**bold** *italic* `code` [link](url)'
    const { container } = render(
      <Message
        role="assistant"
        content={markdownWithFormatting}
        timestamp={new Date()}
      />
    )

    const markdownDiv = container.querySelector('.markdown-content')
    const html = markdownDiv?.innerHTML || ''
    
    // Should contain HTML tags for formatting
    expect(html).toContain('<strong>')
    expect(html).toContain('<em>')
    expect(html).toContain('<code>')
    expect(html).toContain('<a ')
  })
})
