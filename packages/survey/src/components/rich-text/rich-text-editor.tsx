'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { toEditorHtml } from './rich-text-utils'

// Quill touches `document` on import, so it must never load on the server.
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

const MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    [{ size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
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
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder,
}) => {
  // Keeps Quill's link popup inside this editor.
  const [bounds, setBounds] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setBounds}>
      {bounds && (
        <ReactQuill
          theme="snow"
          className="bg-white"
          bounds={bounds}
          value={toEditorHtml(value)}
          modules={MODULES}
          formats={FORMATS}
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
