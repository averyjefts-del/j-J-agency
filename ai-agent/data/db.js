const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'agent.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    config TEXT DEFAULT '{}'
  );

  CREATE TABLE IF NOT EXISTS knowledge_base (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id TEXT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    messages TEXT DEFAULT '[]',
    context TEXT DEFAULT '{}',
    status TEXT DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    name TEXT,
    phone TEXT,
    email TEXT,
    service_interest TEXT,
    needs TEXT,
    urgency TEXT,
    status TEXT DEFAULT 'new',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL,
    lead_id TEXT,
    visitor_id TEXT NOT NULL,
    name TEXT,
    email TEXT,
    phone TEXT,
    service TEXT,
    preferred_date TEXT,
    preferred_time TEXT,
    notes TEXT,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (client_id) REFERENCES clients(id),
    FOREIGN KEY (lead_id) REFERENCES leads(id)
  );
`);

// Seed default client if none exist
const clientCount = db.prepare('SELECT COUNT(*) as count FROM clients').get();
if (clientCount.count === 0) {
  const { v4: uuidv4 } = require('uuid');
  const clientId = uuidv4();
  db.prepare('INSERT INTO clients (id, name, slug, config) VALUES (?, ?, ?, ?)').run(
    clientId,
    'J&J Agency',
    'jj-agency',
    JSON.stringify({
      welcomeMessage: 'Hello! I\'m your AI assistant from J&J Agency. How can I help you today?',
      primaryColor: '#4F46E5',
      companyName: 'J&J Agency',
      askName: true,
      askPhone: true,
      askEmail: true,
      askService: true,
      askNeeds: true,
      askUrgency: true
    })
  );
  console.log(`Created default client: ${clientId}`);
}

module.exports = db;
