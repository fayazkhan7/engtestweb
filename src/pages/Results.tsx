import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResultsChart } from '../components/ResultsChart';
import { CEFRBreakdown } from '../components/CEFRBreakdown';
import { AnswerReview } from '../components/AnswerReview';
import { loadQuestions } from '../services/questionLoader';
import type { Question, UserAnswer, CefrBreakdown } from '../types';
import './Results.css';

interface ResultData {
  attemptId: string;
  score: number;
  percentage: number;
  estimatedCefr: string;
  estimatedIeltsBand: string;
  cefrBreakdown: CefrBreakdown[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
}

export function Results() {
  const [result, setResult] = useState<ResultData | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [showReview, setShowReview] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, []);

  async function loadResult() {
    try {
      const stored = sessionStorage.getItem('lastResult');
      if (!stored) {
        window.location.href = '/';
        return;
      }

      const data = JSON.parse(stored) as ResultData;
      setResult(data);

      const loadedQuestions = await loadQuestions(1);
      setQuestions(loadedQuestions);

      const db = await (await import('../database')).getDb();
      const answers = (await import('../database')).getUserAnswers(db, data.attemptId);
      setUserAnswers(answers);
    } catch (error) {
      console.error('Failed to load result:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="results-page loading">
        <div className="loader" aria-label="Loading"></div>
      </div>
    );
  }

  if (!result) return null;

  const { CEFR_DESCRIPTIONS } = await import('../types');

  return (
    <div className="results-page">
      {showReview ? (
        <AnswerReview 
          questions={questions} 
          userAnswers={userAnswers} 
          onBack={() => setShowReview(false)} 
        />
      ) : (
        <>
          <header className="results-header">
            <div className="results-header-content">
              <h1>Assessment Complete</h1>
              <p className="results-subtitle">Your English Proficiency Results</p>
            </div>
          </header>

          <main className="results-main">
            <ResultsChart 
              cefrBreakdown={result.cefrBreakdown} 
              totalScore={result.score} 
              percentage={result.percentage} 
            />

            <section className="results-section" aria-labelledby="cefr-estimate">
              <div className="result-card cefr-card">
                <div className="cefr-estimate">
                  <div className="cefr-level-large">{result.estimatedCefr}</div>
                  <div className="cefr-level-name">{CEFR_DESCRIPTIONS[result.estimatedCefr]?.name || ''}</div>
                </div>
                <div className="ielts-estimate">
                  <h3>Estimated IELTS Band Range</h3>
                  <div className="ielts-band">{result.estimatedIeltsBand}</div>
                  <p className="ielts-disclaimer">
                    This is an indicative estimate based on grammar assessment only. 
                    IELTS evaluates listening, reading, writing, and speaking separately.
                    Not an official IELTS result.
                  </p>
                </div>
              </div>
            </section>

            <CEFRBreakdown breakdown={result.cefrBreakdown} />

            <section className="results-section" aria-labelledby="strengths-weaknesses">
              <h2 id="strengths-weaknesses" className="section-title">Your Profile</h2>
              <div className="profile-grid">
                {result.strengths.length > 0 && (
                  <div className="profile-card strengths">
                    <h3 className="profile-title">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      Strengths
                    </h3>
                    <ul className="profile-list">
                      {result.strengths.map(s => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {result.weaknesses.length > 0 && (
                  <div className="profile-card weaknesses">
                    <h3 className="profile-title">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      Areas for Improvement
                    </h3>
                    <ul className="profile-list">
                      {result.weaknesses.map(w => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            <section className="results-section" aria-labelledby="recommendations">
              <h2 id="recommendations" className="section-title">Personalized Recommendations</h2>
              <div className="recommendations-card">
                {result.recommendations.map((rec, index) => (
                  <div key={index} className="recommendation-item">
                    <span className="rec-number">{index + 1}</span>
                    <p>{rec}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="results-section" aria-labelledby="summary">
              <h2 id="summary" className="section-title">Summary</h2>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-value success">{result.correctCount}</span>
                  <span className="summary-label">Correct</span>
                </div>
                <div className="summary-item">
                  <span className="summary-value error">{result.incorrectCount}</span>
                  <span className="summary-label">Incorrect</span>
                </div>
                <div className="summary-item">
                  <span className="summary-value warning">{result.unansweredCount}</span>
                  <span className="summary-label">Unanswered</span>
                </div>
              </div>
            </section>

            <div className="results-actions">
              <button className="btn btn-primary btn-lg btn-full" onClick={() => setShowReview(true)}>
                Review My Answers
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
              </button>
              <Link to="/" className="btn btn-secondary btn-lg btn-full">
                Take Another Test
              </Link>
              <Link to="/" className="btn btn-outline btn-full">
                Back to Home
              </Link>
            </div>
          </main>
        </>
      )}
    </div>
  );
}