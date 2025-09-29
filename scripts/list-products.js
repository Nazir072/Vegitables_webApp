const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Resolve DB path relative to this script
const dbPath = path.join(__dirname, '..', 'data', 'app.db');

if (!fs.existsSync(dbPath)) {
  console.error('Database not found at:', dbPath);
  console.error('Start the server once to initialize, or ensure data/app.db exists.');
  process.exit(1);
}

const db = new Database(dbPath);

const rows = db.prepare('SELECT id, name, price FROM products ORDER BY id').all();

if (rows.length === 0) {
  console.log('No products found.');
  process.exit(0);
}

// Format price with 2 decimals for readability
const formatted = rows.map(r => ({ id: r.id, name: r.name, price: Number(r.price).toFixed(2) }));
console.table(formatted);
