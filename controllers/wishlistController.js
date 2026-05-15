// controllers/wishlistController.js
const db = require('../database/database');

// Get user wishlist
exports.getWishlist = (req, res) => {
  db.all(
    `SELECT p.* FROM wishlist w JOIN products p ON w.productId = p.id WHERE w.userId = ?`,
    [req.user.id],
    (err, items) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      res.json({ wishlist: items });
    }
  );
};

// Add to wishlist
exports.addToWishlist = (req, res) => {
  const { productId } = req.body;

  db.run(`INSERT OR IGNORE INTO wishlist (userId, productId) VALUES (?, ?)`, [req.user.id, productId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ message: 'Added to wishlist' });
  });
};

// Remove from wishlist
exports.removeFromWishlist = (req, res) => {
  db.run(`DELETE FROM wishlist WHERE userId = ? AND productId = ?`, [req.user.id, req.params.productId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ message: 'Removed from wishlist' });
  });
};