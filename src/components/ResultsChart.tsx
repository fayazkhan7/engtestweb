import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { CefrBreakdown } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface ResultsChartProps {
  cefrBreakdown: CefrBreakdown[];
  totalScore: number;
  percentage: number;
}

export function ResultsChart({ cefrBreakdown, totalScore, percentage }: ResultsChartProps) {
  const barData = {
    labels: cefrBreakdown.map(b => b.level),
    datasets: [
      {
        label: 'Correct',
        data: cefrBreakdown.map(b => b.correct),
        backgroundColor: [
          '#22c55e', // A1
          '#3b82f6', // A2
          '#f59e0b', // B1
          '#f97316', // B2
          '#a855f7', // C1
          '#ec4899', // C2
        ],
        borderRadius: 8,
        borderSkipped: false,
      },
      {
        label: 'Incorrect',
        data: cefrBreakdown.map(b => b.total - b.correct),
        backgroundColor: 'rgba(220, 38, 38, 0.3)',
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const doughnutData = {
    labels: ['Correct', 'Incorrect', 'Unanswered'],
    datasets: [
      {
        data: [
          cefrBreakdown.reduce((sum, b) => sum + b.correct, 0),
          cefrBreakdown.reduce((sum, b) => sum + (b.total - b.correct - (b.total - b.correct)), 0),
          cefrBreakdown.reduce((sum, b) => sum + (b.total - b.correct), 0) - cefrBreakdown.reduce((sum, b) => sum + (b.total - b.correct), 0),
        ],
        backgroundColor: ['#22c55e', '#dc2626', '#f59e0b'],
        borderWidth: 0,
        cutout: '70%',
      },
    ],
  };

  const totalCorrect = cefrBreakdown.reduce((sum, b) => sum + b.correct, 0);
  const totalQuestions = cefrBreakdown.reduce((sum, b) => sum + b.total, 0);
  const totalIncorrect = totalQuestions - totalCorrect;

  const correctedDoughnutData = {
    labels: ['Correct', 'Incorrect'],
    datasets: [
      {
        data: [totalCorrect, totalIncorrect],
        backgroundColor: ['#22c55e', '#dc2626'],
        borderWidth: 0,
        cutout: '70%',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'var(--color-surface)',
        titleColor: 'var(--color-text-primary)',
        bodyColor: 'var(--color-text-secondary)',
        borderColor: 'var(--color-border)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
  };

  const barOptions = {
    ...options,
    indexAxis: 'y' as const,
    scales: {
      x: {
        stacked: true,
        grid: {
          display: false,
        },
        ticks: {
          display: false,
        },
      },
      y: {
        stacked: true,
        grid: {
          display: false,
        },
        ticks: {
          color: 'var(--color-text-secondary)',
          font: {
            weight: 600,
          },
        },
      },
    },
  };

  const doughnutOptions = {
    ...options,
    plugins: {
      ...options.plugins,
      tooltip: {
        ...options.plugins.tooltip,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="results-chart-container">
      <div className="chart-row">
        <div className="chart-card score-card">
          <div className="score-circle" style={{ 
            '--score-color': percentage >= 70 ? 'var(--color-success)' : percentage >= 50 ? 'var(--color-warning)' : 'var(--color-error)' 
          }}>
            <span className="score-value">{Math.round(percentage)}%</span>
            <span className="score-label">Overall Score</span>
          </div>
          <div className="score-details">
            <div className="score-detail">
              <span className="score-detail-value">{totalCorrect}</span>
              <span className="score-detail-label">Correct</span>
            </div>
            <div className="score-detail">
              <span className="score-detail-value">{totalIncorrect}</span>
              <span className="score-detail-label">Incorrect</span>
            </div>
            <div className="score-detail">
              <span className="score-detail-value">{totalQuestions}</span>
              <span className="score-detail-label">Total</span>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Score Overview</h3>
          <div className="chart-wrapper">
            <Doughnut data={correctedDoughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      <div className="chart-card cefr-chart-card">
        <h3 className="chart-title">Performance by CEFR Level</h3>
        <div className="chart-wrapper">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>
    </div>
  );
}