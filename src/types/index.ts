export interface Question {
  id: string;
  version: number;
  questionNumber: number;
  sentenceA: string;
  sentenceB: string;
  correctAnswer: 'A' | 'B';
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  grammarCategory: string;
  explanation: string;
  differenceHighlight: {
    sentenceA: { start: number; end: number }[];
    sentenceB: { start: number; end: number }[];
  };
}

export interface TestVersion {
  version: number;
  questions: Question[];
}

export interface TestAttempt {
  id: string;
  versionId: number;
  startTime: number;
  completionTime: number | null;
  totalScore: number | null;
  percentage: number | null;
  estimatedCefr: string | null;
  estimatedIeltsBand: string | null;
  isCompleted: boolean;
}

export interface UserAnswer {
  id: string;
  attemptId: string;
  questionId: string;
  selectedOption: 'A' | 'B' | null;
  isCorrect: boolean | null;
  timeTaken: number;
  timestamp: number;
}

export interface AppSettings {
  settingKey: string;
  settingValue: string;
}

export interface CefrBreakdown {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  correct: number;
  total: number;
  accuracy: number;
}

export interface AssessmentResult {
  attempt: TestAttempt;
  answers: UserAnswer[];
  cefrBreakdown: CefrBreakdown[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface Quotation {
  id: number;
  text: string;
  author: string;
}

export const GRAMMAR_CATEGORIES = [
  'Verb Tenses',
  'Subject-Verb Agreement',
  'Articles',
  'Prepositions',
  'Pronouns',
  'Modal Verbs',
  'Conditionals',
  'Passive Voice',
  'Active Voice',
  'Reported Speech',
  'Relative Clauses',
  'Gerunds and Infinitives',
  'Conjunctions',
  'Sentence Structure',
  'Word Order',
  'Quantifiers',
  'Comparatives and Superlatives',
  'Advanced Grammatical Constructions',
  'Inversion',
  'Subjunctive Structures'
] as const;

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const CEFR_DESCRIPTIONS: Record<string, { name: string; description: string }> = {
  A1: { name: 'Beginner', description: 'Can understand and use familiar everyday expressions and very basic phrases.' },
  A2: { name: 'Elementary', description: 'Can understand sentences and frequently used expressions related to areas of immediate relevance.' },
  B1: { name: 'Intermediate', description: 'Can understand the main points of clear standard input on familiar matters regularly encountered.' },
  B2: { name: 'Upper Intermediate', description: 'Can understand the main ideas of complex text on both concrete and abstract topics.' },
  C1: { name: 'Advanced', description: 'Can understand a wide range of demanding, longer texts, and recognise implicit meaning.' },
  C2: { name: 'Proficiency', description: 'Can understand with ease virtually everything heard or read. Can summarise information from different spoken and written sources.' }
};