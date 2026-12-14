import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QuoteDisplay } from '../components/QuoteDisplay';
import { loadQuotations } from '../services/quotationLoader';
import type { Quotation } from '../types';
import './Home.css';

export function Home() {
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotations().then(quotations => {
      const random = quotations[Math.floor(Math.random() * quotations.length)];
      setQuotation(random);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="home-page loading">
        <div className="loader" aria-label="Loading"></div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <header className="home-hero">
        <div className="hero-content">
          <h1 className="hero-title">English Proficiency Test</h1>
          <p className="hero-subtitle">English Level Test Organized by FayyazKhan</p>
        </div>
      </header>

      <main className="home-main">
        {quotation && <QuoteDisplay quotation={quotation} />}

        <div className="cta-section">
          <Link to="/introduction" className="btn btn-primary btn-lg btn-full cta-button">
            Test Your English Level
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
          <p className="cta-note">No registration required • 15 minutes • Instant results</p>
        </div>

        <section className="info-section" aria-labelledby="about-test">
          <h2 id="about-test" className="section-title">About the Assessment</h2>
          <div className="info-grid">
            <div className="info-card">
              <div className="info-icon">50</div>
              <h3>50 Questions</h3>
              <p>Each assessment contains exactly 50 multiple-choice questions covering all CEFR levels.</p>
            </div>
            <div className="info-card">
              <div className="info-icon">⏱</div>
              <h3>15 Seconds Each</h3>
              <p>You have 15 seconds per question. The timer starts automatically and cannot be paused.</p>
            </div>
            <div className="info-card">
              <div className="info-icon">A/B</div>
              <h3>Two Sentences</h3>
              <p>Each question presents two similar sentences. Select the grammatically correct one.</p>
            </div>
            <div className="info-card">
              <div className="info-icon">📊</div>
              <h3>Detailed Results</h3>
              <p>Get CEFR level estimate, IELTS band prediction, and personalized learning recommendations.</p>
            </div>
          </div>
        </section>

        <section className="cefr-section" aria-labelledby="cefr-levels">
          <h2 id="cefr-levels" className="section-title">CEFR Levels Tested</h2>
          <p className="cefr-intro">The assessment covers all six CEFR levels, from Beginner to Proficiency:</p>
          <div className="cefr-grid">
            {[
              { code: 'A1', name: 'Beginner', desc: 'Basic phrases and everyday expressions' },
              { code: 'A2', name: 'Elementary', desc: 'Simple conversations on familiar topics' },
              { code: 'B1', name: 'Intermediate', desc: 'Main points of clear standard input' },
              { code: 'B2', name: 'Upper Intermediate', desc: 'Complex texts and abstract topics' },
              { code: 'C1', name: 'Advanced', desc: 'Demanding texts and implicit meaning' },
              { code: 'C2', name: 'Proficiency', desc: 'Virtually everything heard or read' },
            ].map(level => (
              <article key={level.code} className="cefr-level-card">
                <div className="cefr-level-code">{level.code}</div>
                <div className="cefr-level-name">{level.name}</div>
                <div className="cefr-level-desc">{level.desc}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="features-section" aria-labelledby="features">
          <h2 id="features" className="section-title">Why This Test?</h2>
          <ul className="features-list">
            <li><strong>8 Unique Test Versions:</strong> 400 questions across 8 versions — no repeated tests.</li>
            <li><strong>Real Grammar Assessment:</strong> Tests genuine grammatical knowledge, not vocabulary.</li>
            <li><strong>Adaptive Difficulty Mix:</strong> Questions randomized across all CEFR levels.</li>
            <li><strong>Instant Detailed Feedback:</strong> Explanations for every question after completion.</li>
            <li><strong>Privacy First:</strong> All data stored locally in your browser — no accounts, no tracking.</li>
            <li><strong>Free Forever:</strong> No subscriptions, no hidden costs, no ads.</li>
          </ul>
        </section>
      </main>

      <footer className="home-footer">
        <p>English Proficiency Test • Organized by FayyazKhan • Built with React & SQLite</p>
        <p className="disclaimer">This is an educational assessment tool. Results are estimates and not official certifications.</p>
      </footer>
    </div>
  );
}