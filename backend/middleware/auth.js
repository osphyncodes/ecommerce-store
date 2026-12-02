const jwt = require("jsonwebtoken");
const { User } = require("../models");

function auth(requiredRole) {
  return async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(payload.id);
      if (!user) return res.status(401).json({ message: "Invalid authentication token" });
      if (requiredRole && user.role !== requiredRole) {
        return res.status(403).json({ message: "Administrator access required" });
      }
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired authentication token" });
    }
  };
}

module.exports = auth;
