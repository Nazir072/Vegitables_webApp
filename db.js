const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}
const dbPath = path.join(dataDir, 'app.db');
const db = new Database(dbPath);

db.pragma('journal_mode = wal');

db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  image TEXT,
  description TEXT,
  category TEXT,
  stock INTEGER DEFAULT 0,
  rating REAL DEFAULT 0,
  reviewCount INTEGER DEFAULT 0,
  createdAt TEXT,
  updatedAt TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  fullName TEXT NOT NULL,
  role TEXT DEFAULT 'customer',
  createdAt TEXT
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  productId INTEGER NOT NULL,
  userId INTEGER NOT NULL,
  userName TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  date TEXT,
  FOREIGN KEY(productId) REFERENCES products(id),
  FOREIGN KEY(userId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS wishlists (
  userId INTEGER NOT NULL,
  productId INTEGER NOT NULL,
  PRIMARY KEY (userId, productId),
  FOREIGN KEY(userId) REFERENCES users(id),
  FOREIGN KEY(productId) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  userId INTEGER NOT NULL,
  itemsJson TEXT NOT NULL,
  shippingAddressJson TEXT NOT NULL,
  paymentMethod TEXT NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT,
  FOREIGN KEY(userId) REFERENCES users(id)
);
`);

// Seed products if table empty
const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
if (productCount === 0) {
  const now = new Date().toISOString();
  const seedProducts = [
    { id: 1, name: 'Fresh Tomatoes', price:40, image: 'tomatoes.jpg', description: 'Fresh, ripe tomatoes perfect for salads and cooking', category: 'fruits', stock: 50, rating: 4.5, reviewCount: 23 },
    { id: 2, name: 'Organic Carrots', price: 60, image: 'carrots.jpg', description: 'Organic carrots, sweet and crunchy', category: 'root-vegetables', stock: 30, rating: 4.8, reviewCount: 34 },
    { id: 3, name: 'Fresh Spinach', price: 200, image: 'spinach.jpg', description: 'Fresh organic spinach leaves', category: 'leafy-greens', stock: 25, rating: 4.2, reviewCount: 18 },
    { id: 4, name: 'Bell Pappers', price: 180, image: 'bell-pappers.jpg', description: 'Colorful bell peppers - red, yellow, green', category: 'peppers', stock: 40, rating: 4.6, reviewCount: 27 },
    { id: 5, name: 'Fresh Broccoli', price: 30, image: 'brocoli.jpg', description: 'Fresh broccoli crowns, rich in nutrients', category: 'cruciferous', stock: 35, rating: 4.3, reviewCount: 15 },
    { id: 6, name: 'Organic Potatoes', price: 60, image: 'potatoes.jpg', description: 'Organic potatoes, perfect for any meal', category: 'root-vegetables', stock: 60, rating: 4.7, reviewCount: 42 }
  ];
  const stmt = db.prepare('INSERT INTO products (id, name, price, image, description, category, stock, rating, reviewCount, createdAt, updatedAt) VALUES (@id,@name,@price,@image,@description,@category,@stock,@rating,@reviewCount,@createdAt,@updatedAt)');
  const insertMany = db.transaction((rows) => {
    for (const row of rows) stmt.run({ ...row, createdAt: now, updatedAt: now });
  });
  insertMany(seedProducts);
}

// Seed admin user if not exists
const admin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@freshvegetables.com');
if (!admin) {
  db.prepare('INSERT INTO users (email, password, fullName, role, createdAt) VALUES (?, ?, ?, ?, ?)')
    .run('admin@freshvegetables.com', 'admin123', 'Admin User', 'admin', new Date().toISOString());
}

// Helper functions
function getProducts() {
  return db.prepare('SELECT * FROM products ORDER BY id').all();
}

function getProduct(id) {
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

function listUsers() {
  return db.prepare('SELECT id, email, fullName, role, createdAt FROM users').all();
}

function findUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function findUserByEmailAndPassword(email, password) {
  return db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);
}

function createUser(email, password, fullName) {
  const info = db.prepare('INSERT INTO users (email, password, fullName, role, createdAt) VALUES (?, ?, ?, ?, ?)')
    .run(email, password, fullName, 'customer', new Date().toISOString());
  return db.prepare('SELECT id, email, fullName, role FROM users WHERE id = ?').get(info.lastInsertRowid);
}

function getReviews(productId) {
  return db.prepare('SELECT * FROM reviews WHERE productId = ? ORDER BY date DESC').all(productId);
}

function addReview(productId, userId, userName, rating, comment) {
  db.prepare('INSERT INTO reviews (productId, userId, userName, rating, comment, date) VALUES (?, ?, ?, ?, ?, ?)')
    .run(productId, userId, userName, rating, comment, new Date().toISOString());
  // Update product rating and count
  const stats = db.prepare('SELECT COUNT(*) as cnt, AVG(rating) as avg FROM reviews WHERE productId = ?').get(productId);
  db.prepare('UPDATE products SET rating = ?, reviewCount = ?, updatedAt = ? WHERE id = ?')
    .run(Math.round((stats.avg || 0) * 10) / 10, stats.cnt, new Date().toISOString(), productId);
}

function getWishlistProducts(userId) {
  const productIds = db.prepare('SELECT productId FROM wishlists WHERE userId = ?').all(userId).map(r => r.productId);
  if (productIds.length === 0) return [];
  const placeholders = productIds.map(() => '?').join(',');
  return db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...productIds);
}

function addToWishlist(userId, productId) {
  db.prepare('INSERT OR IGNORE INTO wishlists (userId, productId) VALUES (?, ?)').run(userId, productId);
}

function removeFromWishlist(userId, productId) {
  db.prepare('DELETE FROM wishlists WHERE userId = ? AND productId = ?').run(userId, productId);
}

function createOrder(order) {
  db.prepare(`INSERT INTO orders (id, userId, itemsJson, shippingAddressJson, paymentMethod, total, status, createdAt)
              VALUES (@id,@userId,@itemsJson,@shippingAddressJson,@paymentMethod,@total,@status,@createdAt)`).run(order);
}

function getOrdersByUser(userId) {
  return db.prepare('SELECT * FROM orders WHERE userId = ? ORDER BY datetime(createdAt) DESC').all(userId)
    .map(o => ({
      ...o,
      items: JSON.parse(o.itemsJson),
      shippingAddress: JSON.parse(o.shippingAddressJson)
    }));
}

function updateOrderStatus(orderId, status) {
  db.prepare('UPDATE orders SET status = ?, updatedAt = ? WHERE id = ?').run(status, new Date().toISOString(), orderId);
}

function getAllOrders() {
  return db.prepare('SELECT * FROM orders ORDER BY datetime(createdAt) DESC').all()
    .map(o => ({ ...o, items: JSON.parse(o.itemsJson), shippingAddress: JSON.parse(o.shippingAddressJson) }));
}

function findUserById(id) {
  return db.prepare('SELECT id, email, fullName, role, createdAt FROM users WHERE id = ?').get(id);
}

function addProduct({ name, price, description, category, stock, image }) {
  const now = new Date().toISOString();
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM products').get().nextId;
  db.prepare(`INSERT INTO products (id, name, price, image, description, category, stock, rating, reviewCount, createdAt, updatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`)
    .run(nextId, name, parseFloat(price), image || 'default.jpg', description || '', category || '', parseInt(stock || 0), now, now);
  return getProduct(nextId);
}

function updateProductDb(id, { name, price, description, category, stock, image }) {
  const fields = [];
  const params = [];
  if (name !== undefined) { fields.push('name = ?'); params.push(name); }
  if (price !== undefined) { fields.push('price = ?'); params.push(parseFloat(price)); }
  if (description !== undefined) { fields.push('description = ?'); params.push(description); }
  if (category !== undefined) { fields.push('category = ?'); params.push(category); }
  if (stock !== undefined) { fields.push('stock = ?'); params.push(parseInt(stock)); }
  if (image !== undefined) { fields.push('image = ?'); params.push(image); }
  fields.push('updatedAt = ?'); params.push(new Date().toISOString());
  params.push(id);
  const setClause = fields.join(', ');
  db.prepare(`UPDATE products SET ${setClause} WHERE id = ?`).run(...params);
  return getProduct(id);
}

function deleteProduct(id) {
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
}

module.exports = {
  db,
  getProducts,
  getProduct,
  listUsers,
  findUserByEmail,
  findUserByEmailAndPassword,
  findUserById,
  createUser,
  getReviews,
  addReview,
  getWishlistProducts,
  addToWishlist,
  removeFromWishlist,
  createOrder,
  getOrdersByUser,
  updateOrderStatus,
  getAllOrders,
  addProduct,
  updateProductDb,
  deleteProduct
};
