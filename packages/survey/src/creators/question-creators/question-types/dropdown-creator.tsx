'use client'
import type React from 'react'
import type { DropdownQuestionType } from '../../../types/schema'
import { OptionsCreator } from '../options-creator'
import { OptionNote } from '../../../renderers/option-note'

interface DropdownCreatorProps {
  itemIndex: number
  itemPath: string
  questionData: DropdownQuestionType
  showOptions: boolean
  showShuffleOptions: boolean
  showBranching: boolean
}

export const DropdownCreator: React.FC<DropdownCreatorProps> = ({
  itemIndex,
  showOptions,
  showBranching,
}) => {
  return (
    <>
      {showOptions && (
        <OptionsCreator
          itemIndex={itemIndex}
          questionType="dropdown"
          showBranching={showBranching}
        />
      )}
    </>
  )
}

interface DropdownPreviewProps {
  questionData: DropdownQuestionType
}

// A custom preview for the Dropdown to show a numbered list of options.
export const DropdownPreview: React.FC<DropdownPreviewProps> = ({
  questionData,
}) => {
  const optionsToShow = questionData.options || []

  return (
    <div className="pointer-events-none space-y-2">
      {optionsToShow.slice(0, 3).map((option, index) => (
        <div
          key={option.value}
          className="text-muted-foreground flex items-start space-x-2"
        >
          <span>{index + 1}.</span>
          <div>
            {option.label}
            <OptionNote note={option.note} />
          </div>
        </div>
      ))}
      {questionData.options && questionData.options.length > 3 && (
        <p className="text-muted-foreground text-sm">
          {/* more options  */}+{questionData.options.length - 3}{' '}
          個の追加オプション
          {/* shuffled */}
          {(questionData as any).validation?.shuffleOptions && ' (シャッフル)'}
        </p>
      )}
    </div>
  )
}
