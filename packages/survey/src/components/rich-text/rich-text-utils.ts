// Quill always wraps its output in a block element. Anything else is plain text
// saved before descriptions supported formatting.
const RICH_TEXT_RE = /^\s*<(p|h[1-6]|ol|ul|blockquote|div)[\s>]/i

export const isRichText = (value: string) => RICH_TEXT_RE.test(value)

/** An emptied Quill editor still holds markup such as `<p><br></p>`. */
export const isBlankRichText = (value?: string | null): boolean => {
  if (!value) return true
  const text = isRichText(value) ? value.replace(/<[^>]*>/g, '') : value
  return text.replace(/&nbsp;/g, ' ').trim() === ''
}

/** Escapes legacy plain text so that the editor shows it literally. */
export const toEditorHtml = (value?: string | null): string => {
  if (!value) return ''
  if (isRichText(value)) return value
  const escaped = value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return escaped
    .split(/\r?\n/)
    .map((line) => `<p>${line || '<br>'}</p>`)
    .join('')
}
