import type React from 'react'

/**
 * Supplementary note shown after a choice option's label, in a lighter,
 * thinner style so it reads as secondary to the label itself.
 */
export const OptionNote: React.FC<{ note?: string }> = ({ note }) => {
  const text = note?.trim()
  if (!text) return null
  return <span className="font-light text-gray-500"> ({text})</span>
}

/**
 * Option label plus its note as one inline run, so inside a flex container
 * (Label, SelectItem) the note wraps as text instead of becoming its own column.
 */
export const OptionLabel: React.FC<{ label: string; note?: string }> = ({
  label,
  note,
}) => (
  <span className="leading-snug">
    {label}
    <OptionNote note={note} />
  </span>
)
