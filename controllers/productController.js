// controllers/productController.js
const db = require('../database/database');

// Get all products
exports.getProducts = (req, res) => {
  const { category, search } = req.query;
  let query = `SELECT * FROM products WHERE 1=1`;
  const params = [];

  if (category && category !== 'all') {
    query += ` AND category = ?`;
    params.push(category);
  }

  if (search) {
    query += ` AND (name LIKE ? OR description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ` ORDER BY id DESC`;

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ products });
  });
};

// Get single product
exports.getProduct = (req, res) => {
  db.get(`SELECT * FROM products WHERE id = ?`, [req.params.id], (err, product) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  });
};

// Create product (admin only)
exports.createProduct = (req, res) => {
  const { name, description, price, category, image, isNew, inStock } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({ message: 'Name, price, and category are required' });
  }

  db.run(
    `INSERT INTO products (name, description, price, category, image, isNew, inStock) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, description, price, category, image || null, isNew ? 1 : 0, inStock !== false ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error', error: err.message });
      }
      res.status(201).json({
        message: 'Product created successfully',
        product: { id: this.lastID, name, description, price, category, image, isNew, inStock }
      });
    }
  );
};

// Update product (admin only)
exports.updateProduct = (req, res) => {
  const { name, description, price, category, image, isNew, inStock } = req.body;

  db.run(
    `UPDATE products SET name = ?, description = ?, price = ?, category = ?, image = ?, isNew = ?, inStock = ? WHERE id = ?`,
    [name, description, price, category, image || null, isNew ? 1 : 0, inStock !== false ? 1 : 0, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }
      res.json({ message: 'Product updated successfully' });
    }
  );
};

// Delete product (admin only)
exports.deleteProduct = (req, res) => {
  db.run(`DELETE FROM products WHERE id = ?`, [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  });
};