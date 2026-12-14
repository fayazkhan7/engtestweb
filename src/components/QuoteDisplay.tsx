import type { Quotation } from '../types';
import './QuoteDisplay.css';

interface QuoteDisplayProps {
  quotation: Quotation;
}

export function QuoteDisplay({ quotation }: QuoteDisplayProps) {
  return (
    <blockquote className="quote-card" role="quote" aria-label="Inspirational quote about learning English">
      <p className="quote-text">{quotation.text}</p>
      <footer className="quote-author">— {quotation.author}</footer>
    </blockquote>
  );
}