import { render, screen, fireEvent } from '@testing-library/react'
import { SurveyForm } from '../src/forms/survey-form'
import { SurveyCreator } from '../src/creators/survey-creator'
import { FloatingActionBar } from '../src/creators/floating-action-bar'
import type { SurveySchemaType } from '../src/types/schema'

const formSchema: SurveySchemaType = {
  title: 'Feedback',
  items: [
    { id: 'q_name', type: 'short-text', label: 'What is your name?' },
    { id: 'q_note', type: 'long-text', label: 'Anything else?' },
  ],
}

const creatorSchema: SurveySchemaType = {
  title: 'Creator Survey',
  description: '',
  items: [{ id: 'q_1', type: 'short-text', label: 'Question 1' }],
}

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe('SurveyForm Enter key behavior', () => {
  it('prevents Enter in <input> (short-text) and does not submit', () => {
    const onSubmit = jest.fn()
    render(<SurveyForm schema={formSchema} onSubmit={onSubmit} />)

    const input = screen.getByLabelText(/What is your name\?/)
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    input.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not prevent Enter in <textarea> (long-text)', () => {
    const onSubmit = jest.fn()
    render(<SurveyForm schema={formSchema} onSubmit={onSubmit} />)

    const textarea = screen.getByLabelText(/Anything else\?/)
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    textarea.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
  })
})

describe('SurveyCreator and FloatingActionBar Enter/Space key behavior', () => {
  it('blurs FloatingActionBar add-question and add-section buttons on click', () => {
    const onAddQuestion = jest.fn()
    const onAddSection = jest.fn()
    render(
      <FloatingActionBar
        context={{ top: 0, index: 0 }}
        onAddQuestion={onAddQuestion}
        onAddSection={onAddSection}
      />
    )

    const addQuestionBtn = screen.getByTitle('質問を追加')
    addQuestionBtn.focus()
    expect(document.activeElement).toBe(addQuestionBtn)
    fireEvent.click(addQuestionBtn)
    expect(onAddQuestion).toHaveBeenCalledWith(0)
    expect(document.activeElement).not.toBe(addQuestionBtn)

    const addSectionBtn = screen.getByTitle('セクションを追加')
    addSectionBtn.focus()
    expect(document.activeElement).toBe(addSectionBtn)
    fireEvent.click(addSectionBtn)
    expect(onAddSection).toHaveBeenCalledWith(0)
    expect(document.activeElement).not.toBe(addSectionBtn)
  })

  it('prevents Enter and Space on <button> inside SurveyCreator form', () => {
    const onSubmit = jest.fn()
    const { container } = render(
      <SurveyCreator initialSchema={creatorSchema} onSubmit={onSubmit} />
    )

    // Activate title card so FloatingActionBar renders with the '+' button
    fireEvent.click(screen.getByText('Creator Survey'))
    const addQuestionBtn = screen.getByTitle('質問を追加')

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    addQuestionBtn.dispatchEvent(enterEvent)
    expect(enterEvent.defaultPrevented).toBe(true)

    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    })
    addQuestionBtn.dispatchEvent(spaceEvent)
    expect(spaceEvent.defaultPrevented).toBe(true)

    expect(container.querySelector('form')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('prevents Enter on <input> but allows Space on <input> inside SurveyCreator', () => {
    render(<SurveyCreator initialSchema={creatorSchema} onSubmit={jest.fn()} />)

    fireEvent.click(screen.getByText('Creator Survey'))
    const titleInput = screen.getByPlaceholderText('アンケートのタイトル')

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    titleInput.dispatchEvent(enterEvent)
    expect(enterEvent.defaultPrevented).toBe(true)

    const spaceEvent = new KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    })
    titleInput.dispatchEvent(spaceEvent)
    expect(spaceEvent.defaultPrevented).toBe(false)
  })

  it('does not prevent Enter on <textarea> (question label) inside SurveyCreator', () => {
    render(<SurveyCreator initialSchema={creatorSchema} onSubmit={jest.fn()} />)

    // Click question card to enter edit mode where label <textarea> is rendered
    fireEvent.click(screen.getByText('Question 1'))
    const labelTextarea = screen.getByPlaceholderText('質問')
    expect(labelTextarea.tagName).toBe('TEXTAREA')

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    labelTextarea.dispatchEvent(enterEvent)
    expect(enterEvent.defaultPrevented).toBe(false)
  })

  it('does not prevent Enter on contentEditable elements inside SurveyCreator', () => {
    const { container } = render(
      <SurveyCreator initialSchema={creatorSchema} onSubmit={jest.fn()} />
    )

    const form = container.querySelector('form')!
    const editableDiv = document.createElement('div')
    editableDiv.setAttribute('contenteditable', 'true')
    Object.defineProperty(editableDiv, 'isContentEditable', {
      value: true,
      configurable: true,
    })
    form.appendChild(editableDiv)

    const enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    editableDiv.dispatchEvent(enterEvent)
    expect(enterEvent.defaultPrevented).toBe(false)
  })
})
