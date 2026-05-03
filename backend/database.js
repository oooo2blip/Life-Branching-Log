import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'life-log.db');
const SQL = await initSqlJs();

let db;

export async function initDatabase() {
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  
  db.run(`
    CREATE TABLE IF NOT EXISTS nodes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      is_root INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 0
    )
  `);
  
  db.run(`
    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      from_node_id TEXT NOT NULL,
      to_node_id TEXT NOT NULL,
      choice_text TEXT NOT NULL,
      is_selected INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (from_node_id) REFERENCES nodes(id),
      FOREIGN KEY (to_node_id) REFERENCES nodes(id)
    )
  `);
  
  db.run(`
    CREATE TABLE IF NOT EXISTS current_state (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);
  
  saveDatabase();
  
  const currentNode = db.exec("SELECT value FROM current_state WHERE key = 'current_node_id'");
  if (currentNode.length === 0) {
    const rootNodeId = 'root-' + Date.now();
    db.run(`
      INSERT INTO nodes (id, title, description, is_root, is_active)
      VALUES (?, ?, ?, 1, 1)
    `, [rootNodeId, '人生起点', '从这里开始记录你的人生旅程']);
    
    db.run(`
      INSERT INTO current_state (key, value)
      VALUES ('current_node_id', ?)
    `, [rootNodeId]);
    
    saveDatabase();
  }
  
  console.log('Database initialized successfully');
  return db;
}

export function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function getDb() {
  return db;
}
