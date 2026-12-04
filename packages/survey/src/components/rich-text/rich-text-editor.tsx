'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type ReactQuillType from 'react-quill-new'
import { toEditorHtml } from './rich-text-utils'

// Quill touches `document` on import, so it must never load on the server.
const ReactQuill = dynamic(
  async () => {
    const { default: Quill } = await import('react-quill-new')
    const LoadedQuill: React.FC<
      ReactQuillType.ReactQuillProps & { autoFocus?: boolean }
    > = ({ autoFocus, ...props }) => {
      const ref = useRef<ReactQuillType>(null)
      useEffect(() => {
        if (autoFocus) ref.current?.focus()
        // Only on mount, like the native attribute.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])
      return <Quill ref={ref} {...props} />
    }
    return LoadedQuill
  },
  { ssr: false }
)

const MODULES = {
  toolbar: [
    [{ size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['link', 'clean'],
  ],
}

// Also blocks pasted or dropped images: they would be stored inline as base64.
const FORMATS = [
  ...['header', 'size', 'bold', 'italic', 'underline', 'strike'],
  ...['color', 'background', 'list', 'indent', 'align', 'link'],
]

interface RichTextEditorProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  autoFocus?: boolean
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder,
  autoFocus,
}) => {
  // Keeps Quill's link popup inside this editor.
  const [bounds, setBounds] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setBounds} className="survey-rte">
      {bounds && (
        <ReactQuill
          theme="snow"
          bounds={bounds}
          value={toEditorHtml(value)}
          modules={MODULES}
          formats={FORMATS}
          autoFocus={autoFocus}
          placeholder={placeholder}
          // The semantic output turns every space into &nbsp; (so text stops
          // wrapping) and drops the list markup Quill's stylesheet relies on.
          useSemanticHTML={false}
          onChange={(html, _delta, source) => {
            // 'api' changes are Quill normalizing its input, not user edits.
            if (source === 'user') onChange(html)
          }}
        />
      )}
    </div>
  )
}
