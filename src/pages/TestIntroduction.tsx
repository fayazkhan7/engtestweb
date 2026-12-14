import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loadQuestions } from '../services/questionLoader';
import { getDb, createTestAttempt, getIncompleteAttempt, getSavedAnswers, deleteIncompleteAttempt, persistDatabase } from '../database';
import './TestIntroduction.css';

export function TestIntroduction() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [resuming, setResuming] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);

  useEffect(() => {
    initTest();
  }, []);

  async function initTest() {
    try {
      const db = await getDb();
      
      const incomplete = getIncompleteAttempt(db);
      if (incomplete) {
        const savedAnswers = getSavedAnswers(db, incomplete.id);
        if (savedAnswers.size > 0) {
          setResuming(true);
          setVersion(incomplete.versionId);
          setQuestionCount(savedAnswers.size);
          setLoading(false);
          return;
        } else {
          deleteIncompleteAttempt(db, incomplete.id);
        }
      }

      const lastVersion = await loadQuestions(1);
      const newVersion = ((await getLastUsedVersion(db)) % 8) + 1;
      
      const questions = await loadQuestions(newVersion);
      setVersion(newVersion);
      setQuestionCount(questions.length);
      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize test:', error);
      setLoading(false);
    }
  }

  async function getLastUsedVersion(db: any): Promise<number> {
    const stmt = db.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?');
    stmt.bind(['last_used_version']);
    const result = stmt.step() ? stmt.get()[0] : '0';
    stmt.free();
    return parseInt(result, 10);
  }

  async function handleStart(resume = false) {
    try {
      const db = await getDb();
      
      if (!resume) {
        const incomplete = getIncompleteAttempt(db);
        if (incomplete) {
          deleteIncompleteAttempt(db, incomplete.id);
        }
        
        const attemptId = createTestAttempt(db, version);
        await persistDatabase(db);
        
        sessionStorage.setItem('currentAttemptId', attemptId);
      }
      
      navigate('/assessment');
    } catch (error) {
      console.error('Failed to start test:', error);
    }
  }

  if (loading) {
    return (
      <div className="intro-page loading">
        <div className="loader" aria-label="Loading"></div>
      </div>
    );
  }

  return (
    <div className="intro-page">
      <div className="intro-container">
        <header className="intro-header">
          <h1>Test Your English Level</h1>
          <p className="intro-subtitle">Assessment Version {version} • {questionCount} Questions</p>
        </header>

        <div className="intro-card">
          <div className="intro-details">
            <h2>How It Works</h2>
            <ul className="detail-list">
              <li>
                <span className="detail-number">1</span>
                <div>
                  <strong>50 Questions</strong> — Each with two similar sentences
                </div>
              </li>
              <li>
                <span className="detail-number">2</span>
                <div>
                  <strong>Select the Correct One</strong> — Choose the grammatically correct sentence
                </div>
              </li>
              <li>
                <span className="detail-number">3</span>
                <div>
                  <strong>15 Seconds Per Question</strong> — Timer starts automatically
                </div>
              </li>
              <li>
                <span className="detail-number">4</span>
                <div>
                  <strong>Instant Results</strong> — CEFR level, IELTS estimate & recommendations
                </div>
              </li>
            </ul>
          </div>

          <div className="intro-rules">
            <h3>Important Rules</h3>
            <ul>
              <li>You cannot go back to previous questions</li>
              <li>Unanswered questions count as incorrect</li>
              <li>Refreshing the page will not give extra time</li>
              <li>All 6 CEFR levels (A1–C2) are mixed throughout</li>
            </ul>
          </div>

          <div className="intro-actions">
            {resuming ? (
              <>
                <button className="btn btn-primary btn-lg btn-full" onClick={() => handleStart(true)}>
                  Resume Test ({questionCount} answered)
                </button>
                <button className="btn btn-secondary btn-lg btn-full" onClick={() => handleStart(false)}>
                  Start Fresh Test
                </button>
              </>
            ) : (
              <button className="btn btn-primary btn-lg btn-full" onClick={() => handleStart(false)}>
                Start Assessment
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            )}
          </div>
        </div>

        <Link to="/" className="back-link">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}