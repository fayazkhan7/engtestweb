import type { Question, TestVersion } from '../types';

const versionModules: Record<number, () => Promise<{ default: Question[] }>> = {
  1: () => import('../data/questions/version_01.json'),
  2: () => import('../data/questions/version_02.json'),
  3: () => import('../data/questions/version_03.json'),
  4: () => import('../data/questions/version_04.json'),
  5: () => import('../data/questions/version_05.json'),
  6: () => import('../data/questions/version_06.json'),
  7: () => import('../data/questions/version_07.json'),
  8: () => import('../data/questions/version_08.json')
};

let questionsCache: Map<number, Question[]> = new Map();

export async function loadQuestions(version: number): Promise<Question[]> {
  if (questionsCache.has(version)) {
    return questionsCache.get(version)!;
  }
  
  const loader = versionModules[version];
  if (!loader) {
    throw new Error(`Version ${version} not found`);
  }
  
  const module = await loader();
  const questions = module.default;
  
  const processedQuestions = questions.map(q => ({
    ...q,
    sentenceA: q.sentenceA.trim(),
    sentenceB: q.sentenceB.trim()
  }));
  
  questionsCache.set(version, processedQuestions);
  return processedQuestions;
}

export async function loadAllVersions(): Promise<TestVersion[]> {
  const versions: TestVersion[] = [];
  for (let v = 1; v <= 8; v++) {
    const questions = await loadQuestions(v);
    versions.push({ version: v, questions });
  }
  return versions;
}

export function clearCache(): void {
  questionsCache.clear();
}

export function getQuestionCount(version: number): number {
  const questions = questionsCache.get(version);
  return questions?.length || 0;
}