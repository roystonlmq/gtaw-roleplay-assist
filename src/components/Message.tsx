import { marked } from 'marked'
import DOMPurify from 'dompurify'

interface MessageProps {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function Message({ role, content, timestamp }: MessageProps) {
  const renderContent = () => {
    if (role === 'assistant') {
      // Convert markdown to HTML and sanitize
      const rawHtml = marked.parse(content, { async: false }) as string
      const sanitizedHtml = DOMPurify.sanitize(rawHtml)
      return <div className="markdown-content" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
    }
    return <div>{content}</div>
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div
      className={`mb-4 p-4 rounded-lg ${
        role === 'user'
          ? 'bg-purple-100 ml-auto max-w-[80%]'
          : 'bg-gray-100 mr-auto max-w-[90%]'
      }`}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-sm">
          {role === 'user' ? 'You' : 'RP Assistant'}
        </span>
        <span className="text-xs text-gray-500">{formatTime(timestamp)}</span>
      </div>
      <div className="prose prose-sm max-w-none">{renderContent()}</div>
    </div>
  )
}
