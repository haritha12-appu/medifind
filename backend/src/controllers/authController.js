const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
}

async function register(req, res) {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const allowedRoles = ["user", "provider"];
    const userRole = allowedRoles.includes(role) ? role : "user";

    const [result] = await pool.execute(
      `INSERT INTO users
       (name, email, password_hash, phone, role)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, passwordHash, phone || null, userRole]
    );

    const user = {
      id: result.insertId,
      name,
      email,
      phone: phone || null,
      role: userRole
    };

    const token = generateToken(user);

    return res.status(201).json({
      message: "Registration successful",
      token,
      user
    });
  } catch (error) {
    console.error("Register error:", error.message);

    return res.status(500).json({
      message: "Registration failed"
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const [users] = await pool.execute(
      `SELECT
        id,
        name,
        email,
        password_hash,
        phone,
        role,
        latitude,
        longitude
       FROM users
       WHERE email = ?`,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const user = users[0];

    const passwordValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user);

    delete user.password_hash;

    return res.json({
      message: "Login successful",
      token,
      user
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed"
    });
  }
}

module.exports = {
  register,
  login
};
