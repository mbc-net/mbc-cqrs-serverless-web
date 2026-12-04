import type React from 'react'
import { RichTextContent } from '../components/rich-text/rich-text-content'

/**
 * Supplementary note shown on its own line under a choice option's label, in a
 * lighter, smaller style so it reads as secondary to the label itself.
 * Renders nothing for an empty note.
 */
export const OptionNote: React.FC<{ note?: string }> = ({ note }) => (
  <RichTextContent
    value={note}
    className="mt-1 text-xs font-normal leading-normal text-gray-500"
  />
)

/**
 * Option label with its note underneath, in one wrapper so that inside a flex
 * container (Label, SelectItem) the note does not become its own column.
 */
export const OptionLabel: React.FC<{ label: string; note?: string }> = ({
  label,
  note,
}) => (
  <div className="leading-snug">
    {label}
    <OptionNote note={note} />
  </div>
)
