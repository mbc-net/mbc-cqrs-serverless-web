import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import JSONEditorComponent from '../JSONEditorComponent'

const mockSetText = jest.fn()
const mockGetText = jest.fn(() => '')
const mockSetSchema = jest.fn()
const mockSetMode = jest.fn()
const mockDestroy = jest.fn()
const mockResize = jest.fn()

jest.mock('jsoneditor', () => {
  return jest.fn().mockImplementation(() => ({
    setText: mockSetText,
    getText: mockGetText,
    setSchema: mockSetSchema,
    setMode: mockSetMode,
    destroy: mockDestroy,
    resize: mockResize,
  }))
})

describe('JSONEditorComponent', () => {
  let resizeCallback: ResizeObserverCallback | null = null
  const mockObserve = jest.fn()
  const mockDisconnect = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    resizeCallback = null
    if (typeof window.PointerEvent === 'undefined') {
      ;(global as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent =
        MouseEvent
    }
    ;(global as unknown as { ResizeObserver: unknown }).ResizeObserver = jest
      .fn()
      .mockImplementation((cb: ResizeObserverCallback) => {
        resizeCallback = cb
        return {
          observe: mockObserve,
          disconnect: mockDisconnect,
          unobserve: jest.fn(),
        }
      })
  })

  it('renders fill-parent container without resize handle by default', () => {
    const { container } = render(
      <JSONEditorComponent text="{}" onChangeText={jest.fn()} />
    )

    expect(screen.queryByTestId('json-editor-resizable-container')).toBeNull()
    expect(
      container.querySelector('.jsoneditor-react-container')
    ).not.toBeNull()
    expect(mockObserve).toHaveBeenCalledTimes(1)
  })

  it('calls editor.resize() when ResizeObserver fires', () => {
    render(<JSONEditorComponent text="{}" onChangeText={jest.fn()} />)

    act(() => {
      resizeCallback?.([], {} as ResizeObserver)
    })

    expect(mockResize).toHaveBeenCalledTimes(1)
  })

  it('supports vertical pointer dragging and keyboard resizing when resizable=true', () => {
    render(
      <JSONEditorComponent
        resizable
        defaultHeight={400}
        minHeight={200}
        maxHeight={700}
        text="{}"
        onChangeText={jest.fn()}
      />
    )

    const wrapper = screen.getByTestId('json-editor-resizable-container')
    const separator = screen.getByRole('separator', {
      name: 'JSONエディタの高さを調整',
    })

    expect(wrapper.style.height).toBe('400px')

    // Drag down by 150px
    fireEvent.pointerDown(separator, { clientY: 100 })
    fireEvent.pointerMove(window, { clientY: 250 })
    fireEvent.pointerUp(window)
    expect(wrapper.style.height).toBe('550px')

    // Clamp at maxHeight
    fireEvent.pointerDown(separator, { clientY: 100 })
    fireEvent.pointerMove(window, { clientY: 500 })
    fireEvent.pointerUp(window)
    expect(wrapper.style.height).toBe('700px')

    // Clamp at minHeight when dragging up
    fireEvent.pointerDown(separator, { clientY: 500 })
    fireEvent.pointerMove(window, { clientY: -200 })
    fireEvent.pointerUp(window)
    expect(wrapper.style.height).toBe('200px')

    // Keyboard ArrowDown / ArrowUp
    fireEvent.keyDown(separator, { key: 'ArrowDown' })
    expect(wrapper.style.height).toBe('224px')
    fireEvent.keyDown(separator, { key: 'ArrowUp', shiftKey: true })
    expect(wrapper.style.height).toBe('200px')
  })
})
