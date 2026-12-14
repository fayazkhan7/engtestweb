import type { Question, TestVersion, CefrBreakdown, AssessmentResult, TestAttempt, UserAnswer } from '../types';
import { CEFR_LEVELS } from '../types';

export function loadAllQuestions(): Map<number, Question[]> {
  const questionsMap = new Map<number, Question[]>();
  // Questions are loaded dynamically via import
  return questionsMap;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function selectTestVersion(lastUsedVersion: number): number {
  const nextVersion = (lastUsedVersion % 8) + 1;
  return nextVersion;
}

export function prepareAssessmentQuestions(questions: Question[]): Question[] {
  const shuffled = shuffleArray(questions);
  return shuffled.map((q, index) => ({
    ...q,
    questionNumber: index + 1
  }));
}

export function calculateScore(answers: UserAnswer[], questions: Question[]): {
  totalScore: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  cefrBreakdown: CefrBreakdown[];
} {
  const questionMap = new Map(questions.map(q => [q.id, q]));
  
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  
  const cefrStats: Map<string, { correct: number; total: number }> = new Map();
  CEFR_LEVELS.forEach(level => cefrStats.set(level, { correct: 0, total: 0 }));
  
  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    
    const level = question.cefrLevel;
    const stats = cefrStats.get(level)!;
    stats.total++;
    
    if (answer.selectedOption === null) {
      unansweredCount++;
    } else if (answer.isCorrect) {
      correctCount++;
      stats.correct++;
    } else {
      incorrectCount++;
    }
  }
  
  const totalScore = correctCount;
  const percentage = answers.length > 0 ? (correctCount / answers.length) * 100 : 0;
  
  const cefrBreakdown: CefrBreakdown[] = CEFR_LEVELS.map(level => {
    const stats = cefrStats.get(level)!;
    return {
      level,
      correct: stats.correct,
      total: stats.total,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
    };
  });
  
  return {
    totalScore,
    percentage,
    correctCount,
    incorrectCount,
    unansweredCount,
    cefrBreakdown
  };
}

export function estimateCefrLevel(cefrBreakdown: CefrBreakdown[]): string {
  const levelWeights: Record<string, number> = {
    A1: 1,
    A2: 2,
    B1: 3,
    B2: 4,
    C1: 5,
    C2: 6
  };
  
  let weightedSum = 0;
  let totalWeight = 0;
  
  for (const breakdown of cefrBreakdown) {
    if (breakdown.total > 0) {
      const weight = levelWeights[breakdown.level];
      const accuracy = breakdown.accuracy / 100;
      weightedSum += weight * accuracy * breakdown.total;
      totalWeight += breakdown.total;
    }
  }
  
  if (totalWeight === 0) return 'A1';
  
  const averageLevel = weightedSum / totalWeight;
  
  if (averageLevel >= 5.5) return 'C2';
  if (averageLevel >= 4.5) return 'C1';
  if (averageLevel >= 3.5) return 'B2';
  if (averageLevel >= 2.5) return 'B1';
  if (averageLevel >= 1.5) return 'A2';
  return 'A1';
}

export function estimateIeltsBand(cefrLevel: string, percentage: number): string {
  const cefrToIelts: Record<string, [number, number]> = {
    A1: [1.0, 2.5],
    A2: [2.5, 3.5],
    B1: [3.5, 5.0],
    B2: [5.0, 6.5],
    C1: [6.5, 8.0],
    C2: [8.0, 9.0]
  };
  
  const [min, max] = cefrToIelts[cefrLevel] || [1.0, 9.0];
  
  const range = max - min;
  const position = percentage / 100;
  const estimated = min + range * position;
  
  const lower = Math.floor(estimated * 2) / 2;
  const upper = Math.min(9.0, lower + 1.0);
  
  return `${lower.toFixed(1)}–${upper.toFixed(1)}`;
}

export function generateRecommendations(
  cefrBreakdown: CefrBreakdown[],
  userAnswers: UserAnswer[],
  questions: Question[]
): { strengths: string[]; weaknesses: string[]; recommendations: string[] } {
  const questionMap = new Map(questions.map(q => [q.id, q]));
  
  const categoryStats: Map<string, { correct: number; total: number }> = new Map();
  
  for (const answer of userAnswers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    
    const cat = question.grammarCategory;
    if (!categoryStats.has(cat)) {
      categoryStats.set(cat, { correct: 0, total: 0 });
    }
    const stats = categoryStats.get(cat)!;
    stats.total++;
    if (answer.isCorrect) stats.correct++;
  }
  
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];
  
  for (const [category, stats] of categoryStats) {
    const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    if (accuracy >= 75 && stats.total >= 2) {
      strengths.push(category);
    } else if (accuracy < 60 && stats.total >= 2) {
      weaknesses.push(category);
    }
  }
  
  const weaknessPriority = weaknesses.slice(0, 5);
  
  for (const weakness of weaknessPriority) {
    const recommendation = getRecommendationForCategory(weakness);
    if (recommendation) recommendations.push(recommendation);
  }
  
  const lowestCefr = cefrBreakdown
    .filter(b => b.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];
  
  if (lowestCefr && lowestCefr.accuracy < 60) {
    recommendations.push(
      `Focus on ${lowestCefr.level} level grammar to build a stronger foundation before advancing to ${getNextLevel(lowestCefr.level)}.`
    );
  }
  
  return { strengths, weaknesses, recommendations };
}

function getRecommendationForCategory(category: string): string {
  const recommendations: Record<string, string> = {
    'Verb Tenses': 'Review English verb tenses (present, past, future, perfect, continuous). Practice forming affirmative, negative, and question forms.',
    'Subject-Verb Agreement': 'Study subject-verb agreement rules, especially with collective nouns, indefinite pronouns, and compound subjects.',
    'Articles': 'Practice using a/an/the correctly. Focus on countable vs uncountable nouns and specific vs general references.',
    'Prepositions': 'Learn common preposition collocations (interested in, good at, afraid of). Practice prepositions of time, place, and movement.',
    'Pronouns': 'Review pronoun types (personal, possessive, reflexive, relative). Practice pronoun reference and agreement.',
    'Modal Verbs': 'Study modal verbs (can, could, may, might, must, should, would) for ability, permission, obligation, and deduction.',
    'Conditionals': 'Practice all four conditionals (zero, first, second, third) and mixed conditionals. Focus on if-clause and main clause verb forms.',
    'Passive Voice': 'Learn passive formation (be + past participle) across all tenses. Practice converting active to passive.',
    'Active Voice': 'Practice using active voice for clarity. Identify when passive is overused.',
    'Reported Speech': 'Study backshifting rules for tenses, pronouns, and time expressions in reported speech.',
    'Relative Clauses': 'Practice defining vs non-defining relative clauses. Learn relative pronouns (who, which, that, whose, whom).',
    'Gerunds and Infinitives': 'Memorize verbs followed by gerund vs infinitive. Practice perfect and passive forms.',
    'Conjunctions': 'Study coordinating, subordinating, and correlative conjunctions. Practice complex sentence formation.',
    'Sentence Structure': 'Review sentence types (simple, compound, complex, compound-complex). Practice clause combination.',
    'Word Order': 'Study standard English word order (SVO). Practice question formation, inversion, and emphasis structures.',
    'Quantifiers': 'Learn quantifiers for countable/uncountable nouns (some, any, much, many, few, little, all, both).',
    'Comparatives and Superlatives': 'Review comparative/superlative formation rules. Practice irregular forms and double comparatives avoidance.',
    'Advanced Grammatical Constructions': 'Study cleft sentences, fronting, ellipsis, and other advanced syntactic structures.',
    'Inversion': 'Practice subject-auxiliary inversion after negative adverbials (never, rarely, seldom, only, not only).',
    'Subjunctive Structures': 'Learn mandative subjunctive (recommend that he go), formulaic subjunctive (be that as it may), and were-subjunctive.'
  };
  return recommendations[category] || `Review ${category} grammar rules and practice with exercises.`;
}

function getNextLevel(level: string): string {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const index = levels.indexOf(level);
  return index < levels.length - 1 ? levels[index + 1] : 'C2';
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}