app.use(express.static('public'));

require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Database connection
app.use(express.static("public"));

// ✅ Use environment variables from .env
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
    return;
  }
  console.log("✅ Connected to MySQL");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


let loggedInUserId = null;

// PRODUCTS ROUTES

// Get all products
app.get("/products", (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// AUTH ROUTES

// Register new user
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    (err) => {
      if (err) {
        res.status(400).json({ message: "Username already exists" });
      } else {
        res.json({ message: "User registered successfully" });
      }
    }
  );
});

// Login user
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT id FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });

      if (results.length > 0) {
        loggedInUserId = results[0].id;
        res.json({ message: "Login successful", userId: loggedInUserId });
      } else {
        res.status(401).json({ message: "Invalid username or password" });
      }
    }
  );
});

// CART ROUTES

// Middleware to check if user is logged in
function requireLogin(req, res, next) {
  if (!loggedInUserId) {
    return res.status(401).json({ message: "Login required" });
  }
  next();
}

// Get cart items for logged-in user
app.get("/cart", requireLogin, (req, res) => {
  const sql = `
    SELECT ci.id, p.name, p.price, ci.quantity, (p.price * ci.quantity) AS total
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.user_id = ?
  `;

  db.query(sql, [loggedInUserId], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// Add item to cart
app.post("/cart", requireLogin, (req, res) => {
  const { product_id, quantity } = req.body;

  // Check if item already exists in cart
  db.query(
    "SELECT id FROM cart_items WHERE product_id = ? AND user_id = ?",
    [product_id, loggedInUserId],
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });

      if (results.length > 0) {
        // Update quantity if item exists
        db.query(
          "UPDATE cart_items SET quantity = quantity + ? WHERE product_id = ? AND user_id = ?",
          [quantity, product_id, loggedInUserId],
          (err) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({ message: "Quantity updated" });
          }
        );
      } else {
        // Add new item to cart
        db.query(
          "INSERT INTO cart_items (product_id, quantity, user_id) VALUES (?, ?, ?)",
          [product_id, quantity, loggedInUserId],
          (err) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({ message: "Item added to cart" });
          }
        );
      }
    }
  );
});

// Update item quantity
app.put("/cart/:id", requireLogin, (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  db.query(
    "UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?",
    [quantity, id, loggedInUserId],
    (err) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json({ message: "Quantity updated" });
    }
  );
});

// Remove item from cart
app.delete("/cart/:id", requireLogin, (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM cart_items WHERE id = ? AND user_id = ?",
    [id, loggedInUserId],
    (err) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json({ message: "Item removed from cart" });
    }
  );
});

// Start server
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
