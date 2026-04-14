import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, 'quizbloom.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password TEXT,
    role TEXT DEFAULT 'student',
    provider TEXT DEFAULT 'local',
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS topics (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '',
    color TEXT DEFAULT '#7c3aed',
    week_number INTEGER,
    parent_id TEXT,
    order_index INTEGER DEFAULT 0,
    created_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES topics(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    topic_id TEXT NOT NULL,
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    correct_answer INTEGER NOT NULL,
    explanation TEXT,
    difficulty TEXT DEFAULT 'medium',
    order_index INTEGER DEFAULT 0,
    created_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (topic_id) REFERENCES topics(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    topic_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    answers TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    time_taken INTEGER,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id)
  );
`);

// Seed admin user
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('nehasingh2217789@gmail.com');
if (!adminExists) {
  const { v4: uuidv4 } = await import('uuid');
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare(`INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`)
    .run(uuidv4(), 'Admin', 'nehasingh2217789@gmail.com', hashedPassword, 'admin');
  console.log('Admin user created: nehasingh2217789@gmail.com / admin123');
}

// Seed sample topics
const topicsCount = db.prepare('SELECT COUNT(*) as cnt FROM topics').get();
if (topicsCount.cnt === 0) {
  const { v4: uuidv4 } = await import('uuid');

  const insertTopic = db.prepare(`INSERT INTO topics (id, title, description, icon, color, week_number, parent_id, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertQuestion = db.prepare(`INSERT INTO questions (id, topic_id, question, options, correct_answer, explanation, difficulty) VALUES (?, ?, ?, ?, ?, ?, ?)`);

  // Sample questions for each subject
  const forestQs = [
    { q: 'What is deforestation?', opts: ['Planting new trees', 'Removal of forests', 'Forest conservation', 'Tree pruning'], ans: 1, exp: 'Deforestation is the removal or clearing of forests.' },
    { q: 'Which gas do trees absorb?', opts: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], ans: 2, exp: 'Trees absorb CO2 during photosynthesis.' },
    { q: 'What is sustainable forestry?', opts: ['Cutting all trees', 'Managing forests for long-term use', 'Burning forests', 'Ignoring forests'], ans: 1, exp: 'Sustainable forestry manages forests to meet current needs without compromising future needs.' },
    { q: 'Which is a major cause of deforestation?', opts: ['Rainfall', 'Agriculture expansion', 'Photosynthesis', 'Soil erosion'], ans: 1, exp: 'Agricultural expansion is a leading cause of deforestation worldwide.' },
    { q: 'What is afforestation?', opts: ['Cutting trees', 'Forest fire', 'Planting trees on barren land', 'Soil testing'], ans: 2, exp: 'Afforestation is the process of planting trees on land that has not been forested.' },
  ];

  const disasterQs = [
    { q: 'What is a natural disaster?', opts: ['Man-made accident', 'Natural hazard event causing harm', 'Industrial fire', 'None of these'], ans: 1, exp: 'A natural disaster is a major adverse event resulting from natural processes.' },
    { q: 'Which agency handles disaster relief in India?', opts: ['ISRO', 'NDMA', 'DRDO', 'RBI'], ans: 1, exp: 'NDMA (National Disaster Management Authority) handles disaster relief in India.' },
    { q: 'What does EWS stand for in disaster management?', opts: ['Early Warning System', 'Emergency Water Supply', 'Earth Watch Service', 'Environmental Water Safety'], ans: 0, exp: 'EWS stands for Early Warning System used to alert people before disasters.' },
    { q: 'Which disaster is measured on Richter scale?', opts: ['Flood', 'Earthquake', 'Cyclone', 'Tsunami'], ans: 1, exp: 'Earthquakes are measured on the Richter scale.' },
    { q: 'What is mitigation in disaster management?', opts: ['Ignoring risks', 'Reducing disaster impact', 'Evacuating people', 'Rebuilding after disaster'], ans: 1, exp: 'Mitigation refers to actions taken to reduce the impact of disasters.' },
  ];

  // ─── SUBJECT 1: Forest Management ───
  const forestMgmtId = uuidv4();
  insertTopic.run(forestMgmtId, 'Forest Management', 'Study of forest ecosystems and sustainable management', '', '#059669', null, null, 0);

  for (let w = 1; w <= 12; w++) {
    const weekId = uuidv4();
    insertTopic.run(weekId, `Week ${w}`, `Forest Management - Week ${w}`, '', '#059669', w, forestMgmtId, w - 1);
    // Add 3 sample questions per week
    for (let j = 0; j < 3; j++) {
      const sq = forestQs[(w + j) % forestQs.length];
      insertQuestion.run(uuidv4(), weekId, sq.q, JSON.stringify(sq.opts), sq.ans, sq.exp, ['easy', 'medium', 'hard'][j % 3]);
    }
  }

  // ─── SUBJECT 2: Disaster Management ───
  const disasterMgmtId = uuidv4();
  insertTopic.run(disasterMgmtId, 'Disaster Management', 'Preparedness, response and recovery from disasters', '', '#dc2626', null, null, 1);

  for (let w = 1; w <= 12; w++) {
    const weekId = uuidv4();
    insertTopic.run(weekId, `Week ${w}`, `Disaster Management - Week ${w}`, '', '#dc2626', w, disasterMgmtId, w - 1);
    // Add 3 sample questions per week
    for (let j = 0; j < 3; j++) {
      const sq = disasterQs[(w + j) % disasterQs.length];
      insertQuestion.run(uuidv4(), weekId, sq.q, JSON.stringify(sq.opts), sq.ans, sq.exp, ['easy', 'medium', 'hard'][j % 3]);
    }
  }

  console.log(' Sample topics and questions seeded');
}

export default db;
