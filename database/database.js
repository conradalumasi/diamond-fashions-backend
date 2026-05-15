// database/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

// Determine database path based on environment
let dbPath;
if (process.env.NODE_ENV === 'production') {
  // On Render, use /tmp directory (writable)
  dbPath = path.join('/tmp', 'diamondfashions.db');
} else {
  // Local development
  dbPath = path.join(__dirname, 'diamondfashions.db');
}

// Ensure directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

console.log(`Database path: ${dbPath}`);

// Create database connection
const db = new sqlite3.Database(dbPath);

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      image TEXT,
      isNew BOOLEAN DEFAULT 0,
      inStock BOOLEAN DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Orders table
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderNumber TEXT UNIQUE NOT NULL,
      userId INTEGER,
      customerName TEXT NOT NULL,
      customerEmail TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      zipCode TEXT NOT NULL,
      country TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping INTEGER NOT NULL,
      tax INTEGER NOT NULL,
      total INTEGER NOT NULL,
      paymentMethod TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Order Items table
  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      productName TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price INTEGER NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(id)
    )
  `);

  // Wishlist table
  db.run(`
    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (productId) REFERENCES products(id),
      UNIQUE(userId, productId)
    )
  `);

  // Insert default admin user if not exists
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(`
    INSERT OR IGNORE INTO users (firstName, lastName, email, password, role)
    VALUES ('Admin', 'User', 'admin@diamondfashions.com', ?, 'admin')
  `, [adminPassword]);

  // Insert sample products if no products exist
  db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
    if (err) {
      console.error('Error checking products:', err);
      return;
    }
    
    if (row && row.count === 0) {
      const sampleProducts = [
        ['Classic White Tee', '100% organic cotton essential tee', 299, 'clothing', 'images/products/tee.jpg', 1],
        ['Denim Jacket', 'Classic denim jacket with modern fit', 1899, 'clothing', 'images/products/jacket.jpg', 0],
        ['Leather Crossbody', 'Genuine leather crossbody bag', 1299, 'accessories', 'images/products/bag.jpg', 1],
        ['Comfort Slip-Ons', 'Breathable casual slip-on shoes', 799, 'shoes', 'images/products/shoes.jpg', 0],
        ['Sustainable Hoodie', 'Eco-friendly fleece hoodie', 1499, 'clothing', 'images/products/hoodie.jpg', 1],
        ['Silk Scarf', 'Hand-dyed silk scarf', 499, 'accessories', 'images/products/scarf.jpg', 0],
        ['Summer Dress', 'Lightweight floral summer dress', 1299, 'clothing', 'images/products/dress.jpg', 1]
      ];

      const stmt = db.prepare(`INSERT INTO products (name, description, price, category, image, isNew) VALUES (?, ?, ?, ?, ?, ?)`);
      sampleProducts.forEach(product => {
        stmt.run(product);
      });
      stmt.finalize();
      console.log('Sample products inserted');
    }
  });

  console.log('Database initialized successfully');
});

module.exports = db;