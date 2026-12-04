import createDOMPurify from 'dompurify'

const ALLOWED_TAGS = [
  ...['p', 'div', 'br', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  ...['strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup'],
  ...['ol', 'ul', 'li', 'blockquote', 'a'],
]
const INLINE_TAGS = [...['br', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'a']]
const ALLOWED_ATTR = ['class', 'style', 'href', 'data-list']

let purify: ReturnType<typeof createDOMPurify> | undefined

function getPurify() {
  if (purify) return purify
  // A private instance, so the hook does not affect the host app's DOMPurify.
  purify = createDOMPurify(window)
  purify.addHook('afterSanitizeAttributes', (node) => {
    if (!(node instanceof HTMLElement)) return

    // `ql-ui` carries the list markers.
    // Only Quill's own classes: host utility classes could cover the page.
    const classes = [...node.classList].filter((c) =>
      /^ql-(ui$|(size|align|indent|direction)-)/.test(c)
    )
    if (classes.length) node.className = classes.join(' ')
    else node.removeAttribute('class')

    const { color, backgroundColor } = node.style
    node.removeAttribute('style')
    if (color) node.style.color = color
    if (backgroundColor) node.style.backgroundColor = backgroundColor

    if (node.tagName === 'A' && node.hasAttribute('href')) {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })
  return purify
}

/** Browser only: DOMPurify returns its input untouched when there is no DOM. */
export function sanitizeRichText(html: string): string {
  if (typeof window === 'undefined') return ''
  return getPurify().sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  })
}
