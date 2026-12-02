import { render, screen } from '@testing-library/react'
import { SurveyForm } from '../src/forms/survey-form'
import type { SurveySchemaType } from '../src/types/schema'
import { SurveySchema } from '../src/types/schema'

const schema: SurveySchemaType = {
  title: 'Weather',
  items: [
    {
      id: 'q_radio',
      type: 'single-choice',
      label: 'Radio',
      options: [
        { value: '1', label: 'Cold', note: 'radio note' },
        { value: '2', label: 'Warm', note: '   ' },
      ],
    },
    {
      id: 'q_check',
      type: 'multiple-choice',
      label: 'Checkbox',
      options: [{ value: '1', label: 'Rain', note: 'checkbox note' }],
    },
  ],
}

beforeAll(() => {
  // Radix radio/checkbox measure themselves; jsdom has no ResizeObserver
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

describe('option note', () => {
  it('is accepted by the schema', () => {
    expect(SurveySchema.safeParse(schema).success).toBe(true)
  })

  it('renders after the label of radio and checkbox options', () => {
    render(<SurveyForm schema={schema} onSubmit={jest.fn()} />)
    expect(screen.getByLabelText(/Cold \(radio note\)/)).toBeTruthy()
    expect(screen.getByLabelText(/Rain \(checkbox note\)/)).toBeTruthy()
  })

  it('renders nothing for a blank note', () => {
    render(<SurveyForm schema={schema} onSubmit={jest.fn()} />)
    expect(screen.getByLabelText('Warm')).toBeTruthy()
  })

  it('keeps the note out of the dropdown trigger once an option is chosen', () => {
    const dropdown: SurveySchemaType = {
      title: 'Weather',
      items: [
        {
          id: 'q_pull',
          type: 'dropdown',
          label: 'Pulldown',
          options: [{ value: '1', label: 'Snow', note: 'dropdown note' }],
        },
      ],
    }
    render(
      <SurveyForm
        schema={dropdown}
        onSubmit={jest.fn()}
        defaultValues={{ q_pull: '1' }}
      />
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger.textContent).toContain('Snow')
    expect(trigger.textContent).not.toContain('dropdown note')
  })
})
