import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { useForm, FormProvider } from 'react-hook-form'
import { QuestionCreator } from '../src/creators/question-creators/question-creator'
import {
  ShortTextQuestionSchema,
  type SurveySchemaType,
} from '../src/types/schema'

function Harness({
  defaultLockedRequired,
  enableChangeLockedRequired,
  initialRequired,
  onFormValues,
}: {
  defaultLockedRequired?: boolean
  enableChangeLockedRequired?: boolean
  initialRequired?: boolean
  onFormValues?: (values: SurveySchemaType) => void
} = {}) {
  const methods = useForm<SurveySchemaType>({
    defaultValues: {
      title: 'Survey',
      items: [
        {
          id: 'q_email',
          type: 'short-text',
          label: 'Email',
          locked: true,
          ...(initialRequired !== undefined
            ? { validation: { required: initialRequired } }
            : {}),
        },
      ],
    },
  })
  const [activeElementId, setActiveElementId] = useState<string | null>(null)

  onFormValues?.(methods.getValues())

  return (
    <FormProvider {...methods}>
      <QuestionCreator
        itemIndex={0}
        questionId="q_email"
        removeItem={jest.fn()}
        insertItem={jest.fn()}
        setPendingActiveDataId={jest.fn()}
        activeElementId={activeElementId}
        setActiveElementId={setActiveElementId}
        defaultLockedRequired={defaultLockedRequired}
        enableChangeLockedRequired={enableChangeLockedRequired}
      />
    </FormProvider>
  )
}

describe('locked question', () => {
  it('stays read-only with no delete, duplicate or drag handle when selected', () => {
    const { container } = render(<Harness />)

    fireEvent.click(screen.getByText('Email'))

    expect(screen.getByLabelText('ロックされた質問')).toBeTruthy()
    expect(screen.queryByPlaceholderText('質問')).toBeNull()
    expect(screen.queryByTitle('削除')).toBeNull()
    expect(screen.queryByTitle('複製')).toBeNull()
    expect(container.querySelector('.lucide-grip-horizontal')).toBeNull()
  })

  it('does not render 必須 switch by default when locked question is selected', () => {
    render(<Harness />)

    fireEvent.click(screen.getByText('Email'))

    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByText('必須')).toBeNull()
  })

  it('renders 必須 switch checked and syncs validation.required=true when enableChangeLockedRequired and defaultLockedRequired are true', () => {
    let latestValues: SurveySchemaType | undefined
    render(
      <Harness
        defaultLockedRequired={true}
        enableChangeLockedRequired={true}
        onFormValues={(values) => {
          latestValues = values
        }}
      />
    )

    fireEvent.click(screen.getByText('Email'))

    const requiredSwitch = screen.getByRole('switch')
    expect(requiredSwitch).toBeTruthy()
    expect(requiredSwitch.getAttribute('aria-checked')).toBe('true')
    expect(latestValues?.items?.[0]).toMatchObject({
      validation: { required: true },
    })
  })

  it('preserves existing validation.required=false when defaultLockedRequired is true', () => {
    let latestValues: SurveySchemaType | undefined
    render(
      <Harness
        defaultLockedRequired={true}
        enableChangeLockedRequired={true}
        initialRequired={false}
        onFormValues={(values) => {
          latestValues = values
        }}
      />
    )

    fireEvent.click(screen.getByText('Email'))

    const requiredSwitch = screen.getByRole('switch')
    expect(requiredSwitch).toBeTruthy()
    expect(requiredSwitch.getAttribute('aria-checked')).toBe('false')
    expect(latestValues?.items?.[0]).toMatchObject({
      validation: { required: false },
    })
  })

  it('keeps the locked flag through schema parsing', () => {
    const parsed = ShortTextQuestionSchema.parse({
      id: 'q_email',
      type: 'short-text',
      label: 'Email',
      locked: true,
    })
    expect(parsed.locked).toBe(true)
  })
})
