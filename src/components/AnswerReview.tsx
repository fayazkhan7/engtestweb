import type { Question, UserAnswer } from '../types';
import { CEFR_DESCRIPTIONS } from '../types';
import './AnswerReview.css';

interface AnswerReviewProps {
  questions: Question[];
  userAnswers: UserAnswer[];
  onBack: () => void;
}

export function AnswerReview({ questions, userAnswers, onBack }: AnswerReviewProps) {
  const questionMap = new Map(questions.map(q => [q.id, q]));
  const answerMap = new Map(userAnswers.map(a => [a.questionId, a]));

  return (
    <div className="answer-review">
      <div className="review-header">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Back to Results
        </button>
        <h2>Answer Review</h2>
      </div>

      <div className="review-list" role="list" aria-label="Review of all questions">
        {questions.map((question, index) => {
          const userAnswer = answerMap.get(question.id);
          const isCorrect = userAnswer?.isCorrect === true;
          const isIncorrect = userAnswer?.isCorrect === false && userAnswer?.selectedOption !== null;
          const isUnanswered = userAnswer?.selectedOption === null;
          const userSelected = userAnswer?.selectedOption;

          return (
            <article key={question.id} className="answer-review-item" role="listitem">
              <div className="answer-review-header">
                <span className="answer-review-question">Question {index + 1}</span>
                <div className="answer-review-badges">
                  <span className={`badge badge-${question.cefrLevel.toLowerCase()}`}>
                    {question.cefrLevel}
                  </span>
                  <span className="badge" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' }}>
                    {question.grammarCategory}
                  </span>
                  {isCorrect && <span className="badge badge-success">Correct</span>}
                  {isIncorrect && <span className="badge badge-error">Incorrect</span>}
                  {isUnanswered && <span className="badge badge-warning">Unanswered</span>}
                </div>
              </div>

              <div className="answer-review-sentences">
                <QuestionCard
                  sentence={question.sentenceA}
                  highlights={question.differenceHighlight.sentenceA}
                  optionLabel="A"
                  isCorrect={question.correctAnswer === 'A'}
                  isSelected={userSelected === 'A'}
                  isIncorrect={userSelected === 'A' && question.correctAnswer !== 'A'}
                  disabled={true}
                  onClick={() => {}}
                />
                <QuestionCard
                  sentence={question.sentenceB}
                  highlights={question.differenceHighlight.sentenceB}
                  optionLabel="B"
                  isCorrect={question.correctAnswer === 'B'}
                  isSelected={userSelected === 'B'}
                  isIncorrect={userSelected === 'B' && question.correctAnswer !== 'B'}
                  disabled={true}
                  onClick={() => {}}
                />
              </div>

              <div className="answer-review-explanation">
                <div className="answer-review-explanation-title">Explanation</div>
                <div className="answer-review-explanation-text">{question.explanation}</div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function QuestionCard({ 
  sentence, 
  highlights, 
  optionLabel, 
  isCorrect, 
  isSelected, 
  isIncorrect, 
  disabled,
  onClick 
}: {
  sentence: string;
  highlights: { start: number; end: number }[];
  optionLabel: 'A' | 'B';
  isCorrect: boolean;
  isSelected: boolean;
  isIncorrect: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const highlightedSentence = highlights && highlights.length > 0 ? (
    highlights.reduce((parts, highlight, i, arr) => {
      const sorted = [...highlights].sort((a, b) => a.start - b.start);
      let lastIndex = 0;
      const result: React.ReactNode[] = [];
      
      for (const h of sorted) {
        if (h.start > lastIndex) {
          result.push(sentence.slice(lastIndex, h.start));
        }
        result.push(
          <mark key={h.start} className="highlight">
            {sentence.slice(h.start, h.end)}
          </mark>
        );
        lastIndex = h.end;
      }
      
      if (lastIndex < sentence.length) {
        result.push(sentence.slice(lastIndex));
      }
      
      return result;
    }, [] as React.ReactNode[])
  ) : sentence;

  const cardClass = [
    'review-sentence',
    isCorrect ? 'correct' : '',
    isIncorrect ? 'incorrect' : '',
    isSelected ? 'user-selected' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClass}>
      <div className="review-sentence-header">
        <span className="review-option-label">Option {optionLabel}</span>
        {isCorrect && <span className="review-correct-badge">Correct Answer</span>}
        {isSelected && !isCorrect && <span className="review-your-badge">Your Answer</span>}
      </div>
      <div className="review-sentence-text">{highlightedSentence}</div>
    </div>
  );
}