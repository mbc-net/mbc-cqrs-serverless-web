'use client'

import { useEffect, useState } from 'react'
import { cn } from '../../utils'
import { isBlankRichText, isRichText } from './rich-text-utils'
import { sanitizeRichText } from './sanitize'

interface RichTextContentProps {
  value?: string | null
  className?: string
}

/** Shows a description: formatted HTML, or plain text for older surveys. */
export const RichTextContent: React.FC<RichTextContentProps> = ({
  value,
  className,
}) => {
  const [html, setHtml] = useState('')
  const isRich = !!value && isRichText(value)

  // Sanitizing needs a DOM, so formatted text is filled in after mount.
  useEffect(() => {
    setHtml(isRich ? sanitizeRichText(value) : '')
  }, [value, isRich])

  if (!value || isBlankRichText(value)) return null
  if (!isRich) {
    return <p className={cn('whitespace-pre-wrap', className)}>{value}</p>
  }
  return (
    // Quill's stylesheet scopes its formats to `.ql-snow .ql-editor`; the
    // overrides undo its editing-box layout.
    <div className={cn('ql-snow', className)}>
      <div
        className="ql-editor !h-auto !cursor-auto !overflow-visible !p-0"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
