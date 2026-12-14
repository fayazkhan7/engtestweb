import type { CefrBreakdown } from '../types';
import { CEFR_DESCRIPTIONS } from '../types';
import './CEFRBreakdown.css';

interface CEFRBreakdownProps {
  breakdown: CefrBreakdown[];
  compact?: boolean;
}

export function CEFRBreakdown({ breakdown, compact = false }: CEFRBreakdownProps) {
  if (compact) {
    return (
      <div className="cefr-breakdown-compact" role="region" aria-label="CEFR Level Performance">
        {breakdown.map(item => (
          <div key={item.level} className="cefr-compact-item">
            <span className={`cefr-badge badge-${item.level.toLowerCase()}`}>{item.level}</span>
            <div className="cefr-compact-bar">
              <div 
                className="cefr-compact-fill" 
                style={{ width: `${item.accuracy}%` }}
              />
            </div>
            <span className="cefr-compact-stats">
              {item.correct}/{item.total} ({Math.round(item.accuracy)}%)
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="cefr-breakdown" role="region" aria-label="CEFR Level Performance Breakdown">
      <h3 className="section-title">Performance by CEFR Level</h3>
      <div className="cefr-breakdown-table">
        <div className="cefr-breakdown-row header">
          <div className="cefr-breakdown-level">Level</div>
          <div className="cefr-breakdown-bar-container">Accuracy</div>
          <div className="cefr-breakdown-stats">Correct</div>
          <div className="cefr-breakdown-stats">Total</div>
          <div className="cefr-breakdown-accuracy">%</div>
        </div>
        {breakdown.map(item => (
          <div key={item.level} className="cefr-breakdown-row">
            <div className="cefr-breakdown-level">
              <span className={`cefr-badge badge-${item.level.toLowerCase()}`}>{item.level}</span>
              <span className="cefr-level-name">{CEFR_DESCRIPTIONS[item.level]?.name || ''}</span>
            </div>
            <div className="cefr-breakdown-bar-container">
              <div className="cefr-breakdown-bar">
                <div 
                  className={`cefr-breakdown-fill cefr-${item.level.toLowerCase()}`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>
            <div className="cefr-breakdown-stats">{item.correct}</div>
            <div className="cefr-breakdown-stats">{item.total}</div>
            <div className="cefr-breakdown-accuracy">{Math.round(item.accuracy)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}