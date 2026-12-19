const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");

// Expects:  Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const header = req.header("Authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required" });
  }
  try {
    req.user = jwt.verify(token, jwtSecret); // { id, role, name, email }
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ message: "You do not have access to this resource" });

module.exports = { requireAuth, requireRole };
