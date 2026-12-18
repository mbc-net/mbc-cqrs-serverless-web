import { cn } from '../lib/utils'
import { X } from 'lucide-react'
import React, {
  cloneElement,
  createContext,
  Dispatch,
  ReactElement,
  SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import Draggable from 'react-draggable'
import { ResizableBox } from 'react-resizable'

interface IModalContext {
  openName: string
  close: () => void
  open: Dispatch<SetStateAction<string>>
}

const ModalContext = createContext<IModalContext | null>(null)

function Modal({ children }) {
  const [openName, setOpenName] = useState('')

  const close = () => setOpenName('')
  const open = setOpenName

  return (
    <ModalContext.Provider value={{ openName, close, open }}>
      {children}
    </ModalContext.Provider>
  )
}

function Open({
  children,
  opens: opensWindowName,
}: {
  children: ReactElement
  opens: string
}) {
  const { open } = useContext(ModalContext)!

  return cloneElement(children, { onClick: () => open(opensWindowName) })
}

const DEFAULT_MODAL_WIDTH = 800
const DEFAULT_MODAL_HEIGHT = 800
const MIN_MODAL_WIDTH = 500
const MIN_MODAL_HEIGHT = 320

interface ModalSize {
  width: number
  height: number
}

interface ModalPosition {
  x: number
  y: number
}

type ResizeAxis = 's' | 'e' | 'se'

const RESIZE_CURSOR_CLASS: Record<ResizeAxis, string> = {
  s: 'cursor-ns-resize',
  e: 'cursor-ew-resize',
  se: 'cursor-se-resize',
}

function getViewportClampedSize(): ModalSize {
  if (typeof window === 'undefined') {
    return { width: DEFAULT_MODAL_WIDTH, height: DEFAULT_MODAL_HEIGHT }
  }
  return {
    width: Math.min(
      DEFAULT_MODAL_WIDTH,
      Math.max(MIN_MODAL_WIDTH, window.innerWidth - 32)
    ),
    height: Math.min(
      DEFAULT_MODAL_HEIGHT,
      Math.max(MIN_MODAL_HEIGHT, window.innerHeight - 48)
    ),
  }
}

function clampSizeToViewport(size: ModalSize): ModalSize {
  if (typeof window === 'undefined') {
    return size
  }
  const maxWidth = Math.max(MIN_MODAL_WIDTH, window.innerWidth - 32)
  const maxHeight = Math.max(MIN_MODAL_HEIGHT, window.innerHeight - 48)
  return {
    width: Math.min(size.width, maxWidth),
    height: Math.min(size.height, maxHeight),
  }
}

function getCenteredPosition(size: ModalSize): ModalPosition {
  if (typeof window === 'undefined') {
    return { x: 0, y: 0 }
  }
  return {
    x: Math.max(0, Math.round((window.innerWidth - size.width) / 2)),
    y: Math.max(0, Math.round((window.innerHeight - size.height) / 2)),
  }
}

function Window({ children, name, className, ...props }: any) {
  const { openName, close } = useContext(ModalContext)!
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const hasInitializedSizeRef = useRef(false)
  const isOpen = name === openName

  const [size, setSize] = useState<ModalSize>({
    width: DEFAULT_MODAL_WIDTH,
    height: DEFAULT_MODAL_HEIGHT,
  })
  const [position, setPosition] = useState<ModalPosition | null>(null)
  const [activeResizeAxis, setActiveResizeAxis] = useState<ResizeAxis | null>(
    null
  )

  useEffect(() => {
    if (!isOpen) {
      setPosition(null)
      setActiveResizeAxis(null)
      return
    }

    const nextSize = hasInitializedSizeRef.current
      ? clampSizeToViewport(size)
      : getViewportClampedSize()

    hasInitializedSizeRef.current = true
    setSize(nextSize)
    setPosition(getCenteredPosition(nextSize))
    // Anchor top/left once when opening; resizing only expands width/height.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const style = useMemo(() => {
    return {
      width: size.width + 'px',
      height: size.height + 'px',
    }
  }, [size.width, size.height])

  const handleResize = (nextSize: ModalSize) => {
    setSize({
      ...nextSize,
    })
  }

  if (!isOpen || !position) return null

  return createPortal(
    <Draggable
      nodeRef={nodeRef}
      cancel=".react-resizable-handle, .jsoneditor-react-container, button, input, textarea, select, a, [role='button'], [contenteditable='true']"
      defaultClassName={cn(
        'react-draggable fixed left-0 top-0 z-[1000]',
        activeResizeAxis ? RESIZE_CURSOR_CLASS[activeResizeAxis] : 'cursor-move'
      )}
      defaultPosition={position}
    >
      <div style={style} ref={nodeRef}>
        <ResizableBox
          className="relative"
          width={size.width}
          height={size.height}
          resizeHandles={['s', 'e', 'se']}
          handle={(handleAxis, ref) => {
            if (handleAxis === 's') {
              return (
                <div
                  ref={ref}
                  aria-label="高さをリサイズ"
                  className="react-resizable-handle react-resizable-handle-s group absolute bottom-0 left-4 right-7 z-10 flex h-3 cursor-ns-resize touch-none select-none items-center justify-center"
                >
                  <span className="h-1 w-12 rounded-full bg-gray-400/70 transition-colors group-hover:bg-gray-600" />
                </div>
              )
            }
            if (handleAxis === 'e') {
              return (
                <div
                  ref={ref}
                  aria-label="幅をリサイズ"
                  className="react-resizable-handle react-resizable-handle-e group absolute bottom-7 right-0 top-10 z-10 flex w-3 cursor-ew-resize touch-none select-none items-center justify-center"
                >
                  <span className="h-12 w-1 rounded-full bg-gray-400/60 transition-colors group-hover:bg-gray-600" />
                </div>
              )
            }
            return (
              <div
                ref={ref}
                aria-label="サイズをリサイズ"
                className="react-resizable-handle react-resizable-handle-se group absolute bottom-0 right-0 z-20 flex h-6 w-6 cursor-se-resize touch-none select-none items-end justify-end p-1.5"
              >
                <span className="h-3.5 w-3.5 border-b-[3px] border-r-[3px] border-gray-500 transition-colors group-hover:border-gray-800" />
              </div>
            )
          }}
          onResizeStart={(_, { handle }) =>
            setActiveResizeAxis(handle as ResizeAxis)
          }
          onResize={(_, { size: nextSize }) => handleResize(nextSize)}
          onResizeStop={(_, { size: nextSize }) => {
            handleResize(nextSize)
            setActiveResizeAxis(null)
          }}
          minConstraints={[MIN_MODAL_WIDTH, MIN_MODAL_HEIGHT]}
        >
          <div
            className={cn(
              'bg-background flex h-full w-full flex-col gap-4 overflow-hidden border bg-[hsl(var(--background))] p-6 shadow-lg sm:rounded-lg',
              className
            )}
            {...props}
          >
            <button
              type="button"
              className="ring-offset-background focus:ring-ring absolute right-4 top-4 z-10 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none"
              onClick={close}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>

            <div
              className={cn(
                'flex min-h-0 flex-1 cursor-default flex-col',
                activeResizeAxis && 'pointer-events-none select-none'
              )}
            >
              {cloneElement(children, { onCloseModal: close })}
            </div>
          </div>
        </ResizableBox>
      </div>
    </Draggable>,
    document.body
  )
}

Modal.Open = Open
Modal.Window = Window

export default Modal
