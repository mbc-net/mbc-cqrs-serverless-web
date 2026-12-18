'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import JSONEditor, { JSONEditorOptions } from 'jsoneditor'
import { cn } from '../../lib/utils'

interface JSONEditorComponentProps {
  disabled?: boolean
  text: string
  onChangeText: (jsonString: string) => void
  schema?: object
  onError?: (error: Error) => void
  resizable?: boolean
  defaultHeight?: number
  minHeight?: number
  maxHeight?: number
  className?: string
}

const DEFAULT_RESIZABLE_HEIGHT = 500
const DEFAULT_MIN_HEIGHT = 200

const JSONEditorComponent: React.FC<JSONEditorComponentProps> = ({
  disabled,
  text,
  onChangeText,
  schema,
  onError,
  resizable = false,
  defaultHeight = DEFAULT_RESIZABLE_HEIGHT,
  minHeight = DEFAULT_MIN_HEIGHT,
  maxHeight,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const editorRef = useRef<JSONEditor | null>(null)
  const cleanupDragRef = useRef<(() => void) | null>(null)

  const clampHeight = useCallback(
    (nextHeight: number) => {
      const boundedMin = Math.max(minHeight, nextHeight)
      return maxHeight !== undefined
        ? Math.min(maxHeight, boundedMin)
        : boundedMin
    },
    [minHeight, maxHeight]
  )

  const [height, setHeight] = useState<number>(() => clampHeight(defaultHeight))

  // Use a ref to hold the latest callbacks to avoid re-running effects
  const onChangeTextRef = useRef(onChangeText)
  onChangeTextRef.current = onChangeText

  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  // Initialize editor
  useEffect(() => {
    if (containerRef.current) {
      const options: JSONEditorOptions = {
        mode: disabled ? 'view' : 'code',
        enableSort: false,
        enableTransform: false,
        onChangeText: (jsonString) => {
          // Always call the latest callback
          onChangeTextRef.current(jsonString)
        },
        schema: schema,
        onError: (error) => {
          // Always call the latest callback
          onErrorRef.current?.(error)
        },
      }

      editorRef.current = new JSONEditor(containerRef.current, options)
      editorRef.current.setText(text)
    }

    // Cleanup function to destroy the editor instance on unmount
    return () => {
      if (editorRef.current) {
        editorRef.current.destroy()
        editorRef.current = null
      }
    }
    // Run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep inner editor (Ace) viewport sized to container changes
  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => {
      const editor = editorRef.current as
        | (JSONEditor & { resize?: () => void })
        | null
      editor?.resize?.()
    })
    observer.observe(container)

    return () => {
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    return () => {
      cleanupDragRef.current?.()
    }
  }, [])

  // Update text when prop changes
  useEffect(() => {
    if (editorRef.current && editorRef.current.getText() !== text) {
      editorRef.current.setText(text)
    }
  }, [text])

  // Update schema when prop changes
  useEffect(() => {
    if (editorRef.current && schema) {
      editorRef.current.setSchema(schema)
    }
  }, [schema])

  // Update disabled state when prop changes
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.setMode(disabled ? 'view' : 'code')
    }
  }, [disabled])

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    cleanupDragRef.current?.()

    const startY = e.clientY
    const startHeight = height

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaY = moveEvent.clientY - startY
      if (!Number.isFinite(deltaY)) return
      setHeight(clampHeight(startHeight + deltaY))
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      cleanupDragRef.current = null
    }

    cleanupDragRef.current = cleanup
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }

  const handleResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 24
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHeight((prev) => clampHeight(prev + step))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHeight((prev) => clampHeight(prev - step))
    }
  }

  const editorElement = (
    <div
      className={cn(
        'jsoneditor-react-container',
        disabled && 'jsoneditor-disabled',
        !resizable && className
      )}
      ref={containerRef}
    />
  )

  if (!resizable) {
    return editorElement
  }

  return (
    <div
      data-testid="json-editor-resizable-container"
      className={cn('flex w-full flex-col', className)}
      style={{ height: `${height}px`, minHeight: `${minHeight}px` }}
    >
      <div className="min-h-0 flex-1">{editorElement}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label="JSONエディタの高さを調整"
        aria-valuemin={minHeight}
        aria-valuenow={height}
        {...(maxHeight !== undefined ? { 'aria-valuemax': maxHeight } : {})}
        onPointerDown={handleResizePointerDown}
        onKeyDown={handleResizeKeyDown}
        title="ドラッグして高さを調整"
        className="flex h-3 w-full shrink-0 cursor-ns-resize touch-none select-none items-center justify-center border-x border-b border-[hsl(var(--primary))] bg-[hsl(var(--muted))] transition-colors hover:bg-[hsl(var(--accent))] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]"
      >
        <span className="h-1 w-10 rounded-full bg-[hsl(var(--muted-foreground))]/50" />
      </div>
    </div>
  )
}

export default JSONEditorComponent
