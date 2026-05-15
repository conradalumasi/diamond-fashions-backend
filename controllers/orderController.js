// controllers/orderController.js
const db = require('../database/database');

// Create new order
exports.createOrder = (req, res) => {
  const {
    firstName, lastName, email, phone,
    address, city, state, zipCode, country,
    subtotal, shipping, tax, total, paymentMethod, items
  } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'Order must have items' });
  }

  const orderNumber = 'DF-' + Date.now().toString().slice(-8);
  const customerName = `${firstName} ${lastName}`;

  db.run(
    `INSERT INTO orders (orderNumber, userId, customerName, customerEmail, customerPhone, address, city, state, zipCode, country, subtotal, shipping, tax, total, paymentMethod, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [orderNumber, req.user?.id || null, customerName, email, phone, address, city, state, zipCode, country, subtotal, shipping, tax, total, paymentMethod],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Database error', error: err.message });
      }

      const orderId = this.lastID;
      const stmt = db.prepare(`INSERT INTO order_items (orderId, productId, productName, quantity, price) VALUES (?, ?, ?, ?, ?)`);
      
      items.forEach(item => {
        stmt.run(orderId, item.productId, item.name, item.quantity, item.price);
      });
      stmt.finalize();

      res.status(201).json({
        message: 'Order created successfully',
        order: { id: orderId, orderNumber, total, status: 'pending' }
      });
    }
  );
};

// Get all orders (admin) or user's orders
exports.getOrders = (req, res) => {
  let query = `SELECT * FROM orders`;
  const params = [];

  if (req.user.role !== 'admin') {
    query += ` WHERE userId = ? OR customerEmail = ?`;
    params.push(req.user.id, req.user.email);
  }

  query += ` ORDER BY createdAt DESC`;

  db.all(query, params, (err, orders) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }

    // Get items for each order
    const ordersWithItems = orders.map(order => {
      return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM order_items WHERE orderId = ?`, [order.id], (err, items) => {
          if (err) reject(err);
          resolve({ ...order, items });
        });
      });
    });

    Promise.all(ordersWithItems).then(results => {
      res.json({ orders: results });
    }).catch(() => {
      res.json({ orders });
    });
  });
};

// Update order status (admin only)
exports.updateOrderStatus = (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  db.run(`UPDATE orders SET status = ? WHERE id = ?`, [status, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order status updated successfully' });
  });
};

// Get order statistics (admin only)
exports.getOrderStats = (req, res) => {
  db.get(`SELECT COUNT(*) as totalOrders, SUM(total) as totalRevenue FROM orders WHERE status != 'cancelled'`, (err, stats) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ stats: { totalOrders: stats.totalOrders || 0, totalRevenue: stats.totalRevenue || 0 } });
  });
};