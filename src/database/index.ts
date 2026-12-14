import { openDB, DBSchema, IDBPDatabase } from 'idb';
import initSqlJs, { Database } from 'sql.js';

interface SqliteDB extends DBSchema {
  sqlite: {
    key: string;
    value: ArrayBuffer;
  };
}

const DB_NAME = 'english-proficiency-test';
const STORE_NAME = 'sqlite';
const DB_KEY = 'main';

let sqlJsInitialized = false;
let SQL: any = null;

export async function initSqlJsLib(): Promise<void> {
  if (sqlJsInitialized) return;
  SQL = await initSqlJs({
    locateFile: (file: string) => `https://sql.js.org/dist/${file}`
  });
  sqlJsInitialized = true;
}

export async function getDb(): Promise<Database> {
  await initSqlJsLib();
  
  const db = await openDB<SqliteDB>(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME);
    }
  });

  const savedData = await db.get(STORE_NAME, DB_KEY);
  
  let database: Database;
  if (savedData) {
    database = new SQL.Database(new Uint8Array(savedData));
  } else {
    database = new SQL.Database();
    initializeSchema(database);
    await saveDb(db, database);
  }

  return database;
}

function initializeSchema(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS test_attempts (
      id TEXT PRIMARY KEY,
      version_id INTEGER NOT NULL,
      start_time INTEGER NOT NULL,
      completion_time INTEGER,
      total_score INTEGER,
      percentage REAL,
      estimated_cefr TEXT,
      estimated_ielts_band TEXT,
      is_completed INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_answers (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      selected_option TEXT,
      is_correct INTEGER,
      time_taken INTEGER,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (attempt_id) REFERENCES test_attempts(id)
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      setting_key TEXT PRIMARY KEY,
      setting_value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_user_answers_attempt ON user_answers(attempt_id);
    CREATE INDEX IF NOT EXISTS idx_test_attempts_completed ON test_attempts(is_completed);

    INSERT OR IGNORE INTO app_settings (setting_key, setting_value) VALUES ('last_used_version', '0');
  `);
}

async function saveDb(idbDb: IDBPDatabase<SqliteDB>, db: Database): Promise<void> {
  const data = db.export();
  await idbDb.put(STORE_NAME, data.buffer, DB_KEY);
}

export async function persistDatabase(db: Database): Promise<void> {
  const idbDb = await openDB<SqliteDB>(DB_NAME, 1);
  await saveDb(idbDb, db);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getSetting(db: Database, key: string): string | null {
  const stmt = db.prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?');
  stmt.bind([key]);
  const result = stmt.step() ? stmt.get()[0] : null;
  stmt.free();
  return result as string | null;
}

export function setSetting(db: Database, key: string, value: string): void {
  db.run('INSERT OR REPLACE INTO app_settings (setting_key, setting_value) VALUES (?, ?)', [key, value]);
}

export function getLastUsedVersion(db: Database): number {
  const value = getSetting(db, 'last_used_version');
  return value ? parseInt(value, 10) : 0;
}

export function setLastUsedVersion(db: Database, version: number): void {
  setSetting(db, 'last_used_version', version.toString());
}

export function createTestAttempt(db: Database, versionId: number): string {
  const id = generateId();
  const startTime = Date.now();
  db.run(
    'INSERT INTO test_attempts (id, version_id, start_time, is_completed) VALUES (?, ?, ?, 0)',
    [id, versionId, startTime]
  );
  return id;
}

export function saveAnswer(
  db: Database,
  attemptId: string,
  questionId: string,
  selectedOption: 'A' | 'B' | null,
  isCorrect: boolean | null,
  timeTaken: number
): void {
  const id = generateId();
  const timestamp = Date.now();
  db.run(
    'INSERT INTO user_answers (id, attempt_id, question_id, selected_option, is_correct, time_taken, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, attemptId, questionId, selectedOption, isCorrect ? 1 : 0, timeTaken, timestamp]
  );
}

export function completeTestAttempt(
  db: Database,
  attemptId: string,
  totalScore: number,
  percentage: number,
  estimatedCefr: string,
  estimatedIeltsBand: string
): void {
  const completionTime = Date.now();
  db.run(
    'UPDATE test_attempts SET completion_time = ?, total_score = ?, percentage = ?, estimated_cefr = ?, estimated_ielts_band = ?, is_completed = 1 WHERE id = ?',
    [completionTime, totalScore, percentage, estimatedCefr, estimatedIeltsBand, attemptId]
  );
}

export function getTestAttempts(db: Database): any[] {
  const stmt = db.prepare('SELECT * FROM test_attempts WHERE is_completed = 1 ORDER BY completion_time DESC');
  const results: any[] = [];
  while (stmt.step()) {
    const row = stmt.get();
    results.push({
      id: row[0],
      versionId: row[1],
      startTime: row[2],
      completionTime: row[3],
      totalScore: row[4],
      percentage: row[5],
      estimatedCefr: row[6],
      estimatedIeltsBand: row[7],
      isCompleted: row[8]
    });
  }
  stmt.free();
  return results;
}

export function getTestAttempt(db: Database, attemptId: string): any | null {
  const stmt = db.prepare('SELECT * FROM test_attempts WHERE id = ?');
  stmt.bind([attemptId]);
  const result = stmt.step() ? stmt.get() : null;
  stmt.free();
  if (!result) return null;
  return {
    id: result[0],
    versionId: result[1],
    startTime: result[2],
    completionTime: result[3],
    totalScore: result[4],
    percentage: result[5],
    estimatedCefr: result[6],
    estimatedIeltsBand: result[7],
    isCompleted: result[8]
  };
}

export function getUserAnswers(db: Database, attemptId: string): any[] {
  const stmt = db.prepare('SELECT * FROM user_answers WHERE attempt_id = ? ORDER BY timestamp');
  stmt.bind([attemptId]);
  const results: any[] = [];
  while (stmt.step()) {
    const row = stmt.get();
    results.push({
      id: row[0],
      attemptId: row[1],
      questionId: row[2],
      selectedOption: row[3],
      isCorrect: row[4] === 1,
      timeTaken: row[5],
      timestamp: row[6]
    });
  }
  stmt.free();
  return results;
}

export function getIncompleteAttempt(db: Database): any | null {
  const stmt = db.prepare('SELECT * FROM test_attempts WHERE is_completed = 0 ORDER BY start_time DESC LIMIT 1');
  const result = stmt.step() ? stmt.get() : null;
  stmt.free();
  if (!result) return null;
  return {
    id: result[0],
    versionId: result[1],
    startTime: result[2],
    completionTime: result[3],
    totalScore: result[4],
    percentage: result[5],
    estimatedCefr: result[6],
    estimatedIeltsBand: result[7],
    isCompleted: result[8]
  };
}

export function getSavedAnswers(db: Database, attemptId: string): Map<string, { option: 'A' | 'B' | null; timeTaken: number }> {
  const answers = getUserAnswers(db, attemptId);
  const map = new Map();
  for (const answer of answers) {
    map.set(answer.questionId, { option: answer.selectedOption, timeTaken: answer.timeTaken });
  }
  return map;
}

export function deleteIncompleteAttempt(db: Database, attemptId: string): void {
  db.run('DELETE FROM user_answers WHERE attempt_id = ?', [attemptId]);
  db.run('DELETE FROM test_attempts WHERE id = ?', [attemptId]);
}