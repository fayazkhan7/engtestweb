import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnswerReview } from '../components/AnswerReview';
import { loadQuestions } from '../services/questionLoader';
import { getDb, getUserAnswers } from '../database';
import type { Question, UserAnswer } from '../types';
import './Review.css';

export function Review() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState('');

  useEffect(() => {
    loadReview();
  }, []);

  async function loadReview() {
    try {
      const stored = sessionStorage.getItem('lastResult');
      if (!stored) {
        window.location.href = '/';
        return;
      }

      const data = JSON.parse(stored);
      setAttemptId(data.attemptId);

      const loadedQuestions = await loadQuestions(1);
      setQuestions(loadedQuestions);

      const db = await getDb();
      const answers = getUserAnswers(db, data.attemptId);
      setUserAnswers(answers);
    } catch (error) {
      console.error('Failed to load review:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="review-page loading">
        <div className="loader" aria-label="Loading"></div>
      </div>
    );
  }

  return (
    <div className="review-page">
      <header className="review-header">
        <div className="review-header-content">
          <Link to="/results" className="back-button" aria-label="Back to results">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </Link>
          <h1>Answer Review</h1>
        </div>
      </header>

      <main className="review-main">
        <AnswerReview 
          questions={questions} 
          userAnswers={userAnswers} 
          onBack={() => window.location.href = '/results'} 
        />
      </main>
    </div>
  );
}