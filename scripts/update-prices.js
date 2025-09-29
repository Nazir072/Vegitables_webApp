const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Usage:
//   node scripts/update-prices.js                         -> reads scripts/price-updates.json
//   node scripts/update-prices.js <mapping.json>          -> reads the provided json file
//   node scripts/update-prices.js --multiply=<factor>     -> multiplies all prices by factor
// JSON mapping format: { "<productId>": <newPrice>, ... }

const args = process.argv.slice(2);
const multiplyArg = args.find(a => a.startsWith('--multiply=') || a.startsWith('-m='));
const multiplyFactor = multiplyArg ? Number(multiplyArg.split('=')[1]) : null;

const mappingArg = args.find(a => !a.startsWith('--') && !a.startsWith('-m='));
const defaultMappingPath = path.join(__dirname, 'price-updates.json');
const mappingPath = mappingArg ? path.resolve(process.cwd(), mappingArg) : defaultMappingPath;

const dbPath = path.join(__dirname, '..', 'data', 'app.db');
if (!fs.existsSync(dbPath)) {
  console.error('Database not found at:', dbPath);
  process.exit(1);
}

const db = new Database(dbPath);

if (multiplyArg) {
  if (!Number.isFinite(multiplyFactor) || multiplyFactor <= 0) {
    console.error('Invalid --multiply factor. Provide a positive number, e.g., --multiply=120');
    process.exit(1);
  }
  const selectAll = db.prepare('SELECT id, name, price FROM products ORDER BY id');
  const rows = selectAll.all();
  if (rows.length === 0) {
    console.log('No products found. Nothing to update.');
    process.exit(0);
  }
  const updates = rows.map(r => ({ id: r.id, name: r.name, oldPrice: r.price, newPrice: Number((r.price * multiplyFactor).toFixed(2)) }));
  const updateStmt = db.prepare('UPDATE products SET price = ?, updatedAt = ? WHERE id = ?');
  const now = new Date().toISOString();
  const trx = db.transaction((rows) => {
    for (const row of rows) {
      updateStmt.run(row.newPrice, now, row.id);
    }
  });
  trx(updates);
  console.log(`Applied multiplier ${multiplyFactor} to all products:`);
  for (const u of updates) {
    console.log(`- [${u.id}] ${u.name}: ${u.oldPrice} -> ${u.newPrice}`);
  }
  console.log(`Success: ${updates.length} product(s) updated.`);
  process.exit(0);
}

if (!fs.existsSync(mappingPath)) {
  console.error('Price mapping JSON not found at:', mappingPath);
  console.error('Create one based on scripts/price-updates.example.json or use --multiply=<factor>');
  process.exit(1);
}

let mapping;
try {
  const raw = fs.readFileSync(mappingPath, 'utf8');
  mapping = JSON.parse(raw);
} catch (e) {
  console.error('Failed to read/parse mapping JSON:', e.message);
  process.exit(1);
}

if (typeof mapping !== 'object' || mapping === null) {
  console.error('Invalid mapping: expected a JSON object of { "id": price }');
  process.exit(1);
}

const getStmt = db.prepare('SELECT id, name, price FROM products WHERE id = ?');
const updateStmt = db.prepare('UPDATE products SET price = ?, updatedAt = ? WHERE id = ?');

const entries = Object.entries(mapping);
if (entries.length === 0) {
  console.log('Mapping is empty; nothing to update.');
  process.exit(0);
}

// Validate and prepare updates
const updates = [];
for (const [idStr, newPriceRaw] of entries) {
  const id = parseInt(idStr, 10);
  const newPrice = Number(newPriceRaw);
  if (!Number.isInteger(id) || Number.isNaN(newPrice)) {
    console.warn(`Skipping invalid entry: { id: ${idStr}, price: ${newPriceRaw} }`);
    continue;
  }
  const existing = getStmt.get(id);
  if (!existing) {
    console.warn(`Product id ${id} not found; skipping.`);
    continue;
  }
  updates.push({ id, name: existing.name, oldPrice: existing.price, newPrice });
}

if (updates.length === 0) {
  console.log('No valid updates to apply.');
  process.exit(0);
}

const now = new Date().toISOString();
const trx = db.transaction((rows) => {
  for (const row of rows) {
    updateStmt.run(row.newPrice, now, row.id);
  }
});

trx(updates);

console.log('Updated prices for the following products:');
for (const u of updates) {
  console.log(`- [${u.id}] ${u.name}: ${u.oldPrice} -> ${u.newPrice}`);
}
console.log(`Success: ${updates.length} product(s) updated.`);
