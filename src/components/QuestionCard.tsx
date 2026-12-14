import { useMemo } from 'react';
import './QuestionCard.css';

interface HighlightRange {
  start: number;
  end: number;
}

interface QuestionCardProps {
  sentence: string;
  highlights: HighlightRange[];
  isSelected: boolean;
  isCorrect?: boolean;
  isIncorrect?: boolean;
  onClick: () => void;
  disabled?: boolean;
  optionLabel: 'A' | 'B';
}

export function QuestionCard({ 
  sentence, 
  highlights, 
  isSelected, 
  isCorrect, 
  isIncorrect, 
  onClick, 
  disabled,
  optionLabel 
}: QuestionCardProps) {
  const highlightedSentence = useMemo(() => {
    if (!highlights || highlights.length === 0) return sentence;
    
    const sortedHighlights = [...highlights].sort((a, b) => a.start - b.start);
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    
    for (const highlight of sortedHighlights) {
      if (highlight.start > lastIndex) {
        parts.push(sentence.slice(lastIndex, highlight.start));
      }
      parts.push(
        <mark key={highlight.start} className="highlight">
          {sentence.slice(highlight.start, highlight.end)}
        </mark>
      );
      lastIndex = highlight.end;
    }
    
    if (lastIndex < sentence.length) {
      parts.push(sentence.slice(lastIndex));
    }
    
    return parts;
  }, [sentence, highlights]);

  const cardClass = [
    'question-card',
    isSelected ? 'selected' : '',
    isCorrect ? 'correct' : '',
    isIncorrect ? 'incorrect' : '',
    disabled ? 'disabled' : ''
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={cardClass}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-label={`Option ${optionLabel}`}
      tabIndex={disabled ? -1 : 0}
    >
      <div className="option-badge">{optionLabel}</div>
      <div className="sentence-text">{highlightedSentence}</div>
      {isCorrect && <div className="correct-indicator" aria-label="Correct answer">✓</div>}
      {isIncorrect && <div className="incorrect-indicator" aria-label="Incorrect answer">✗</div>}
    </button>
  );
}