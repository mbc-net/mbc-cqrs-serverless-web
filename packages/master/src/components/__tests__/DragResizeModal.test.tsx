import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import Modal from '../DragResizeModal'

describe('DragResizeModal', () => {
  const originalInnerWidth = window.innerWidth
  const originalInnerHeight = window.innerHeight

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: originalInnerWidth,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: originalInnerHeight,
    })
  })

  it('clamps initial modal dimensions to viewport and renders vertical, horizontal, and corner resize handles', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1024,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 680,
    })

    render(
      <Modal>
        <Modal.Open opens="json-modal">
          <button type="button">Open</button>
        </Modal.Open>
        <Modal.Window name="json-modal">
          <div data-testid="modal-body">Content</div>
        </Modal.Window>
      </Modal>
    )

    fireEvent.click(screen.getByText('Open'))

    expect(screen.getByTestId('modal-body')).toBeTruthy()
    expect(screen.getByLabelText('高さをリサイズ')).toBeTruthy()
    expect(screen.getByLabelText('幅をリサイズ')).toBeTruthy()
    expect(screen.getByLabelText('サイズをリサイズ')).toBeTruthy()

    const resizableContainer = document.querySelector(
      '.react-resizable'
    ) as HTMLElement
    expect(resizableContainer).not.toBeNull()
    expect(resizableContainer.style.width).toBe('800px')
    expect(resizableContainer.style.height).toBe('632px')

    const draggableContainer = document.querySelector(
      '.react-draggable'
    ) as HTMLElement
    expect(draggableContainer).not.toBeNull()
    expect(draggableContainer.className).toContain('fixed')
    expect(draggableContainer.className).toContain('left-0')
    expect(draggableContainer.className).toContain('top-0')
    expect(draggableContainer.className).not.toContain('top-1/2')
    expect(draggableContainer.className).not.toContain('left-1/2')
    expect(draggableContainer.className).not.toContain('-translate-x-1/2')
    expect(draggableContainer.className).not.toContain('-translate-y-1/2')
    expect(draggableContainer.style.transform).toBe('translate(112px,24px)')
  })

  it('keeps top/left anchored when resizing e, s, and se handles without recentering', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1024,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 680,
    })

    render(
      <Modal>
        <Modal.Open opens="json-modal">
          <button type="button">Open</button>
        </Modal.Open>
        <Modal.Window name="json-modal">
          <div data-testid="modal-body">Content</div>
        </Modal.Window>
      </Modal>
    )

    fireEvent.click(screen.getByText('Open'))

    const draggableContainer = document.querySelector(
      '.react-draggable'
    ) as HTMLElement
    const resizableContainer = document.querySelector(
      '.react-resizable'
    ) as HTMLElement
    const initialTransform = draggableContainer.style.transform
    expect(initialTransform).toBe('translate(112px,24px)')

    // Drag right edge ('e') right by +120px: only width expands
    const eHandle = screen.getByLabelText('幅をリサイズ')
    fireEvent.mouseDown(eHandle, { clientX: 912, clientY: 300, button: 0 })
    fireEvent.mouseMove(document, { clientX: 1032, clientY: 300 })
    fireEvent.mouseUp(document, { clientX: 1032, clientY: 300 })

    expect(resizableContainer.style.width).toBe('920px')
    expect(resizableContainer.style.height).toBe('632px')
    expect(draggableContainer.style.transform).toBe(initialTransform)

    // Drag bottom edge ('s') down by +80px: only height expands
    const sHandle = screen.getByLabelText('高さをリサイズ')
    fireEvent.mouseDown(sHandle, { clientX: 500, clientY: 656, button: 0 })
    fireEvent.mouseMove(document, { clientX: 500, clientY: 736 })
    fireEvent.mouseUp(document, { clientX: 500, clientY: 736 })

    expect(resizableContainer.style.width).toBe('920px')
    expect(resizableContainer.style.height).toBe('712px')
    expect(draggableContainer.style.transform).toBe(initialTransform)

    // Drag corner ('se') diagonally by (+50px, +40px): width & height expand, top/left anchored
    const seHandle = screen.getByLabelText('サイズをリサイズ')
    fireEvent.mouseDown(seHandle, { clientX: 1032, clientY: 736, button: 0 })
    fireEvent.mouseMove(document, { clientX: 1082, clientY: 776 })
    fireEvent.mouseUp(document, { clientX: 1082, clientY: 776 })

    expect(resizableContainer.style.width).toBe('970px')
    expect(resizableContainer.style.height).toBe('752px')
    expect(draggableContainer.style.transform).toBe(initialTransform)

    // Drag modal itself, then resize again: new top/left stays anchored
    fireEvent.mouseDown(draggableContainer, {
      clientX: 200,
      clientY: 40,
      button: 0,
    })
    fireEvent.mouseMove(document, { clientX: 260, clientY: 70 })
    fireEvent.mouseUp(document, { clientX: 260, clientY: 70 })
    expect(draggableContainer.style.transform).toBe('translate(172px,54px)')

    fireEvent.mouseDown(seHandle, { clientX: 1142, clientY: 806, button: 0 })
    fireEvent.mouseMove(document, { clientX: 1182, clientY: 826 })
    fireEvent.mouseUp(document, { clientX: 1182, clientY: 826 })

    expect(resizableContainer.style.width).toBe('1010px')
    expect(resizableContainer.style.height).toBe('772px')
    expect(draggableContainer.style.transform).toBe('translate(172px,54px)')
  })

  it('recenters modal and clamps oversized dimensions to viewport on reopen', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1400,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 900,
    })

    render(
      <Modal>
        <Modal.Open opens="json-modal">
          <button type="button">Open</button>
        </Modal.Open>
        <Modal.Window name="json-modal">
          <div data-testid="modal-body">Content</div>
        </Modal.Window>
      </Modal>
    )

    fireEvent.click(screen.getByText('Open'))

    const seHandle = screen.getByLabelText('サイズをリサイズ')
    fireEvent.mouseDown(seHandle, { clientX: 1100, clientY: 850, button: 0 })
    fireEvent.mouseMove(document, { clientX: 1300, clientY: 900 })
    fireEvent.mouseUp(document, { clientX: 1300, clientY: 900 })

    const resizable = document.querySelector('.react-resizable') as HTMLElement
    expect(resizable.style.width).toBe('1000px')
    expect(resizable.style.height).toBe('850px')

    // Close modal
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByTestId('modal-body')).toBeNull()

    // Shrink viewport and reopen
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1024,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 680,
    })

    fireEvent.click(screen.getByText('Open'))

    const reopenedResizable = document.querySelector(
      '.react-resizable'
    ) as HTMLElement
    const reopenedDraggable = document.querySelector(
      '.react-draggable'
    ) as HTMLElement
    expect(reopenedResizable.style.width).toBe('992px')
    expect(reopenedResizable.style.height).toBe('632px')
    expect(reopenedDraggable.style.transform).toBe('translate(16px,24px)')
  })
})
