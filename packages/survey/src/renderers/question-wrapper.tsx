'use client'
import { RichTextContent } from '../components/rich-text/rich-text-content'
import { Label } from '../ui/label'
import type React from 'react'
import { useFormContext } from 'react-hook-form'

interface QuestionWrapperProps {
  questionId: string
  label: string
  description?: string
  descriptionBottom?: string
  isRequired?: boolean
  children: React.ReactNode
}

/**
 * A consistent wrapper for each question that displays the label, description,
 * and any validation errors from react-hook-form.
 */
export const QuestionWrapper: React.FC<QuestionWrapperProps> = ({
  questionId,
  label,
  description,
  descriptionBottom,
  isRequired,
  children,
}) => {
  const {
    formState: { errors },
  } = useFormContext()
  const error = errors[questionId]

  return (
    <div
      data-question-id={questionId}
      style={{ scrollMarginTop: '10rem' }}
      className="bg-card text-card-foreground focus-within:ring-ring mb-8 rounded-lg border p-6 shadow-sm transition-all duration-300 ease-in-out focus-within:ring-2"
    >
      <Label
        htmlFor={questionId}
        className="block whitespace-pre-line text-lg font-semibold leading-relaxed tracking-tight"
      >
        {label}
        {isRequired && <span className="text-destructive ml-1">*</span>}
      </Label>
      <RichTextContent
        value={description}
        className="text-muted-foreground mb-4 mt-1 text-sm"
      />
      <div className="mt-4">{children}</div>
      <RichTextContent
        value={descriptionBottom}
        className="text-muted-foreground mt-4 text-sm"
      />
      {error && (
        <p role="alert" className="text-destructive mt-2 text-sm font-medium">
          {error.message?.toString()}
        </p>
      )}
    </div>
  )
}
