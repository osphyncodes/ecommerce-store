const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const { User } = require("../models");
const router = express.Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false
});

function tokenFor(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
}
function cleanUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

router.post("/register", limiter, async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;
    if (!fullName || !email || !password)
      return res.status(400).json({ message: "Full name, email and password are required" });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (confirmPassword !== undefined && password !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match" });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ where: { email: normalizedEmail } }))
      return res.status(409).json({ message: "An account with this email already exists" });
    const user = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12)
    });
    res.status(201).json({ token: tokenFor(user), user: cleanUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", limiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({
      where: { email: String(email).trim().toLowerCase() }
    });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid email or password" });
    res.json({ token: tokenFor(user), user: cleanUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", auth(), (req, res) => res.json({ user: cleanUser(req.user) }));
router.post("/logout", (_req, res) => res.json({ message: "Logged out successfully" }));
module.exports = router;
