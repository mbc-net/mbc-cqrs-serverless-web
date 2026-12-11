import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SurveyForm } from '../src/forms/survey-form'
import type { SurveySchemaType } from '../src/types/schema'

const multiSectionSchema: SurveySchemaType = {
  title: 'Multi-Section Survey',
  items: [
    {
      id: 'sec_1',
      type: 'section-header',
      title: 'Section 1',
    },
    {
      id: 'q_optional',
      type: 'short-text',
      label: 'Optional question',
    },
    {
      id: 'q_required_choice',
      type: 'single-choice',
      label: 'Required choice',
      validation: { required: true },
      options: [
        { label: 'Option A', value: 'a' },
        { label: 'Option B', value: 'b' },
      ],
    },
    {
      id: 'sec_2',
      type: 'section-header',
      title: 'Section 2',
    },
    {
      id: 'q_sec2',
      type: 'short-text',
      label: 'Section 2 question',
    },
  ],
}

const singleSectionSchema: SurveySchemaType = {
  title: 'Single-Section Survey',
  items: [
    {
      id: 'q_optional_text',
      type: 'short-text',
      label: 'Optional text',
    },
    {
      id: 'q_required_single',
      type: 'single-choice',
      label: 'Required single choice',
      validation: { required: true },
      options: [
        { label: 'Yes', value: 'yes' },
        { label: 'No', value: 'no' },
      ],
    },
  ],
}

describe('SurveyForm validation scroll behavior', () => {
  const originalResizeObserver = global.ResizeObserver
  const originalScrollIntoView = Element.prototype.scrollIntoView
  let scrollIntoViewMock: jest.Mock

  beforeAll(() => {
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })

  afterAll(() => {
    global.ResizeObserver = originalResizeObserver
  })

  beforeEach(() => {
    scrollIntoViewMock = jest.fn()
    Element.prototype.scrollIntoView = scrollIntoViewMock
  })

  afterEach(() => {
    Element.prototype.scrollIntoView = originalScrollIntoView
  })

  it('scrolls to the first invalid [data-question-id] element when clicking 次へ with unanswered required question', async () => {
    const onSubmit = jest.fn()
    const { container } = render(
      <SurveyForm schema={multiSectionSchema} onSubmit={onSubmit} />
    )

    fireEvent.click(screen.getByRole('button', { name: '次へ' }))

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1)
    })

    const targetEl = container.querySelector(
      '[data-question-id="q_required_choice"]'
    )
    expect(targetEl).not.toBeNull()
    expect(scrollIntoViewMock.mock.instances[0]).toBe(targetEl)
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('scrolls to the first invalid [data-question-id] element when clicking submit with unanswered required question', async () => {
    const onSubmit = jest.fn()
    const { container } = render(
      <SurveyForm schema={singleSectionSchema} onSubmit={onSubmit} />
    )

    fireEvent.click(screen.getByRole('button', { name: 'アンケートを送信' }))

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1)
    })

    const targetEl = container.querySelector(
      '[data-question-id="q_required_single"]'
    )
    expect(targetEl).not.toBeNull()
    expect(scrollIntoViewMock.mock.instances[0]).toBe(targetEl)
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('scrolls to the first invalid [data-question-id] element on form onSubmit when unanswered required question', async () => {
    const onSubmit = jest.fn()
    const { container } = render(
      <SurveyForm schema={singleSectionSchema} onSubmit={onSubmit} />
    )

    const form = container.querySelector('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form!)

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1)
    })

    const targetEl = container.querySelector(
      '[data-question-id="q_required_single"]'
    )
    expect(targetEl).not.toBeNull()
    expect(scrollIntoViewMock.mock.instances[0]).toBe(targetEl)
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('scrolls to an earlier non-ref required question instead of jumping focus to a later short-text input', async () => {
    const onSubmit = jest.fn()
    const mixedSchema = {
      id: 'survey-mixed',
      title: 'Mixed Validation Survey',
      items: [
        {
          id: 'q_first_choice',
          type: 'single-choice' as const,
          label: 'First Required Choice',
          options: [{ value: 'a', label: 'A' }],
          validation: { required: true },
        },
        {
          id: 'q_later_text',
          type: 'short-text' as const,
          label: 'Later Required Text',
          validation: { required: true },
        },
      ],
    }

    const { container } = render(
      <SurveyForm schema={mixedSchema} onSubmit={onSubmit} />
    )

    const form = container.querySelector('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form!)

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1)
    })

    const firstEl = container.querySelector(
      '[data-question-id="q_first_choice"]'
    )
    const laterInput = container.querySelector('input#q_later_text')
    expect(firstEl).not.toBeNull()
    expect(laterInput).not.toBeNull()
    expect(scrollIntoViewMock.mock.instances[0]).toBe(firstEl)
    expect(document.activeElement).not.toBe(laterInput)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
