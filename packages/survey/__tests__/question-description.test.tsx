import { act, fireEvent, render, screen } from '@testing-library/react'
import { FormProvider, useForm } from 'react-hook-form'
import { QuestionCreator } from '../src/creators/question-creators/question-creator'
import { SurveyForm } from '../src/forms/survey-form'
import {
  isBlankRichText,
  toEditorHtml,
} from '../src/components/rich-text/rich-text-utils'
import { sanitizeRichText } from '../src/components/rich-text/sanitize'
import { SurveySchema, type SurveySchemaType } from '../src/types/schema'

const survey = (
  description?: string,
  descriptionBottom?: string
): SurveySchemaType => ({
  title: 'Survey',
  items: [
    {
      id: 'q1',
      type: 'short-text',
      label: 'Question',
      description,
      descriptionBottom,
    },
  ],
})

describe('question descriptions on the answer form', () => {
  it('keeps descriptionBottom through schema parsing', () => {
    const parsed = SurveySchema.parse(survey('a', '<p>b</p>'))
    expect(parsed.items[0]).toMatchObject({ descriptionBottom: '<p>b</p>' })
  })

  it('renders one above and one below the answer', () => {
    const { container } = render(
      <SurveyForm
        schema={survey('<p>top</p>', '<p><strong>bottom</strong></p>')}
        onSubmit={jest.fn()}
      />
    )
    const input = container.querySelector('input, textarea')!
    const { DOCUMENT_POSITION_PRECEDING: before } = Node
    const { DOCUMENT_POSITION_FOLLOWING: after } = Node
    expect(
      input.compareDocumentPosition(screen.getByText('top')) & before
    ).toBeTruthy()
    const bottom = screen.getByText('bottom')
    expect(bottom.tagName).toBe('STRONG')
    expect(input.compareDocumentPosition(bottom) & after).toBeTruthy()
  })

  it('shows legacy plain text literally', () => {
    render(<SurveyForm schema={survey('5 < 10 & <b>x')} onSubmit={jest.fn()} />)
    expect(screen.getByText('5 < 10 & <b>x')).toBeTruthy()
  })

  it('renders nothing for an emptied editor', () => {
    const { container } = render(
      <SurveyForm
        schema={survey('<p><br></p>', '<p>&nbsp;</p>')}
        onSubmit={jest.fn()}
      />
    )
    expect(container.querySelector('.ql-editor')).toBeNull()
  })
})

describe('rich text helpers', () => {
  it('strips scripts, handlers, images and unsafe links', () => {
    const out = sanitizeRichText(
      '<p onclick="x()">hi<script>x()</script><img src=x onerror=x()>' +
        '<a href="javascript:x()">l</a></p>'
    )
    expect(out).not.toMatch(/script|onclick|onerror|<img/)
    expect(out).toContain('hi')
  })

  it('keeps Quill formatting but drops layout styles and foreign classes', () => {
    const out = sanitizeRichText(
      '<p class="ql-align-center fixed" style="color: red; position: fixed">a</p>' +
        '<ol><li data-list="bullet"><span class="ql-ui"></span>b</li></ol><a href="https://a.test">c</a>'
    )
    expect(out).toContain('class="ql-align-center"')
    expect(out).toContain('color: red')
    expect(out).not.toContain('fixed')
    expect(out).toContain('data-list="bullet"')
    expect(out).toContain('<span class="ql-ui">')
    expect(out).toContain('rel="noopener noreferrer"')
  })

  it('detects blanks and escapes plain text for the editor', () => {
    expect(isBlankRichText('<p><br></p>')).toBe(true)
    expect(isBlankRichText('<p>a</p>')).toBe(false)
    expect(toEditorHtml('a < b')).toBe('<p>a &lt; b</p>')
    expect(toEditorHtml('<p>a</p>')).toBe('<p>a</p>')
  })
})

describe('question creator menu', () => {
  it('toggles the two descriptions independently', async () => {
    const values: { get?: () => SurveySchemaType } = {}
    function Harness() {
      const methods = useForm<SurveySchemaType>({
        defaultValues: survey('', '<p>below</p>'),
      })
      values.get = methods.getValues
      return (
        <FormProvider {...methods}>
          <QuestionCreator
            itemIndex={0}
            questionId="q1"
            removeItem={jest.fn()}
            insertItem={jest.fn()}
            setPendingActiveDataId={jest.fn()}
            activeElementId="q1"
            setActiveElementId={jest.fn()}
          />
        </FormProvider>
      )
    }
    const { container } = render(<Harness />)
    const open = () => {
      const trigger = container.querySelector('[aria-haspopup="menu"]')!
      fireEvent.keyDown(trigger, { key: 'Enter' })
    }
    const checked = (name: string) =>
      screen
        .getByRole('menuitemcheckbox', { name })
        .getAttribute('aria-checked')

    await act(async () => open())
    expect(checked('質問説明１（上）')).toBe('false')
    expect(checked('質問説明２（下）')).toBe('true')

    await act(async () => {
      fireEvent.click(
        screen.getByRole('menuitemcheckbox', { name: '質問説明１（上）' })
      )
    })
    await act(async () => open())
    expect(checked('質問説明１（上）')).toBe('true')
    expect(checked('質問説明２（下）')).toBe('true')

    await act(async () => {
      fireEvent.click(
        screen.getByRole('menuitemcheckbox', { name: '質問説明２（下）' })
      )
    })
    expect(values.get!().items[0]).toMatchObject({ descriptionBottom: '' })
  })
})
