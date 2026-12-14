import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer } from '../components/Timer';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionCard } from '../components/QuestionCard';
import { loadQuestions } from '../services/questionLoader';
import { getDb, saveAnswer, completeTestAttempt, persistDatabase, getIncompleteAttempt, getSavedAnswers } from '../database';
import { prepareAssessmentQuestions } from '../services/assessmentEngine';
import type { Question, UserAnswer } from '../types';
import './Assessment.css';

const QUESTION_TIME_LIMIT = 15000;

export function Assessment() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | null>(null);
  const [answers, setAnswers] = useState<Map<string, { option: 'A' | 'B' | null; timeTaken: number }>>(new Map());
  const [attemptId, setAttemptId] = useState<string>('');
  const [version, setVersion] = useState(0);

  const timerRef = useRef<number>();
  const questionStartRef = useRef<number>(0);
  const answeredRef = useRef(false);

  useEffect(() => {
    initAssessment();
  }, []);

  async function initAssessment() {
    try {
      const db = await getDb();
      const savedAttemptId = sessionStorage.getItem('currentAttemptId');
      
      let attempt: any = null;
      if (savedAttemptId) {
        const stmt = db.prepare('SELECT * FROM test_attempts WHERE id = ?');
        stmt.bind([savedAttemptId]);
        if (stmt.step()) {
          const row = stmt.get();
          attempt = {
            id: row[0],
            versionId: row[1],
            startTime: row[2],
          };
        }
        stmt.free();
      }

      if (!attempt) {
        const incomplete = getIncompleteAttempt(db);
        if (incomplete) {
          attempt = incomplete;
        }
      }

      if (!attempt) {
        navigate('/introduction');
        return;
      }

      setAttemptId(attempt.id);
      setVersion(attempt.versionId);

      const loadedQuestions = await loadQuestions(attempt.versionId);
      const preparedQuestions = prepareAssessmentQuestions(loadedQuestions);
      setQuestions(preparedQuestions);

      const savedAnswers = getSavedAnswers(db, attempt.id);
      setAnswers(savedAnswers);
      
      if (savedAnswers.size > 0) {
        setCurrentIndex(savedAnswers.size);
      }

      setLoading(false);
      startQuestionTimer();
    } catch (error) {
      console.error('Failed to initialize assessment:', error);
      navigate('/introduction');
    }
  }

  const startQuestionTimer = useCallback(() => {
    if (currentIndex >= questions.length) {
      handleComplete();
      return;
    }

    answeredRef.current = false;
    questionStartRef.current = Date.now();
    setTimeLeft(QUESTION_TIME_LIMIT);
    setSelectedOption(null);
    setIsActive(true);
  }, [currentIndex, questions.length]);

  const handleTimeUp = useCallback(() => {
    if (answeredRef.current) return;
    answeredRef.current = true;
    setIsActive(false);
    handleSubmit(null);
  }, []);

  const handleSelect = useCallback((option: 'A' | 'B') => {
    if (answeredRef.current || !isActive) return;
    setSelectedOption(option);
  }, [isActive]);

  const handleSubmit = useCallback(async (option: 'A' | 'B' | null) => {
    if (answeredRef.current) return;
    answeredRef.current = true;
    setIsActive(false);
    setSubmitting(true);

    const question = questions[currentIndex];
    if (!question) {
      setSubmitting(false);
      return;
    }

    const timeTaken = Date.now() - questionStartRef.current;
    const isCorrect = option === question.correctAnswer;

    setAnswers(prev => {
      const next = new Map(prev);
      next.set(question.id, { option, timeTaken });
      return next;
    });

    try {
      const db = await getDb();
      saveAnswer(db, attemptId, question.id, option, isCorrect, timeTaken);
      await persistDatabase(db);
    } catch (error) {
      console.error('Failed to save answer:', error);
    }

    setTimeout(() => {
      setSubmitting(false);
      setCurrentIndex(prev => prev + 1);
    }, 300);
  }, [questions, currentIndex, attemptId]);

  const handleComplete = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const db = await getDb();
      const userAnswers = Array.from(answers.entries()).map(([questionId, data]) => ({
        questionId,
        selectedOption: data.option,
        isCorrect: data.option !== null ? data.option === questions.find(q => q.id === questionId)?.correctAnswer : false,
        timeTaken: data.timeTaken,
      }));

      const { calculateScore, estimateCefrLevel, estimateIeltsBand, generateRecommendations } = await import('../services/assessmentEngine');
      
      const scoreData = calculateScore(userAnswers, questions);
      const estimatedCefr = estimateCefrLevel(scoreData.cefrBreakdown);
      const estimatedIeltsBand = estimateIeltsBand(estimatedCefr, scoreData.percentage);
      const { strengths, weaknesses, recommendations } = generateRecommendations(scoreData.cefrBreakdown, userAnswers, questions);

      completeTestAttempt(db, attemptId, scoreData.totalScore, scoreData.percentage, estimatedCefr, estimatedIeltsBand);
      await persistDatabase(db);

      sessionStorage.removeItem('currentAttemptId');
      
      sessionStorage.setItem('lastResult', JSON.stringify({
        attemptId,
        score: scoreData.totalScore,
        percentage: scoreData.percentage,
        estimatedCefr,
        estimatedIeltsBand,
        cefrBreakdown: scoreData.cefrBreakdown,
        strengths,
        weaknesses,
        recommendations,
        correctCount: scoreData.correctCount,
        incorrectCount: scoreData.incorrectCount,
        unansweredCount: scoreData.unansweredCount,
      }));

      navigate('/results');
    } catch (error) {
      console.error('Failed to complete assessment:', error);
      setSubmitting(false);
    }
  }, [answers, questions, attemptId, navigate, submitting]);

  useEffect(() => {
    startQuestionTimer();
  }, [currentIndex, startQuestionTimer]);

  if (loading) {
    return (
      <div className="assessment-page loading">
        <div className="loader" aria-label="Loading"></div>
      </div>
    );
  }

  if (currentIndex >= questions.length) {
    return null;
  }

  const question = questions[currentIndex];
  const progress = currentIndex + 1;

  return (
    <div className="assessment-page">
      <header className="assessment-header">
        <div className="header-left">
          <span className="version-badge">Version {version}</span>
        </div>
        <div className="header-center">
          <ProgressBar current={progress} total={questions.length} />
        </div>
        <div className="header-right">
          <Timer 
            timeLeft={timeLeft} 
            totalTime={QUESTION_TIME_LIMIT} 
            onTimeUp={handleTimeUp} 
            isActive={isActive} 
          />
        </div>
      </header>

      <main className="assessment-main">
        <div className="question-container">
          <div className="question-header">
            <h2 className="question-number">Question {progress} of {questions.length}</h2>
            <p className="question-instruction">Which sentence is grammatically correct?</p>
          </div>

          <div className="question-options" role="radiogroup" aria-label="Select the correct sentence">
            <QuestionCard
              sentence={question.sentenceA}
              highlights={question.differenceHighlight.sentenceA}
              optionLabel="A"
              isSelected={selectedOption === 'A'}
              onClick={() => handleSelect('A')}
              disabled={answeredRef.current || !isActive || submitting}
            />
            <QuestionCard
              sentence={question.sentenceB}
              highlights={question.differenceHighlight.sentenceB}
              optionLabel="B"
              isSelected={selectedOption === 'B'}
              onClick={() => handleSelect('B')}
              disabled={answeredRef.current || !isActive || submitting}
            />
          </div>

          {answeredRef.current && (
            <div className="answer-feedback" aria-live="polite">
              {selectedOption === question.correctAnswer ? (
                <div className="feedback-correct">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                  Correct!
                </div>
              ) : selectedOption ? (
                <div className="feedback-incorrect">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                  Incorrect. The correct answer was {question.correctAnswer}.
                </div>
              ) : (
                <div className="feedback-timeout">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  Time's up! The correct answer was {question.correctAnswer}.
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="assessment-footer">
        {answeredRef.current && !submitting && currentIndex < questions.length - 1 && (
          <button className="btn btn-primary btn-full" onClick={() => setCurrentIndex(prev => prev + 1)}>
            Next Question
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        )}
        {answeredRef.current && !submitting && currentIndex === questions.length - 1 && (
          <button className="btn btn-primary btn-full" onClick={handleComplete}>
            View Results
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
            </svg>
          </button>
        )}
        {submitting && (
          <div className="submitting-indicator">
            <div className="spinner" aria-label="Saving"></div>
            <span>Saving...</span>
          </div>
        )}
      </footer>
    </div>
  );
}