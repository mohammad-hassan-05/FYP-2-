const jwt = require("jsonwebtoken");

const verifyToken = (token) => jwt.verify(token, process.env.SECRET);

const tryVerifyCustomerToken = (token) => {
  if (!token || typeof token !== "string") return null;
  const trimmed = token.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return null;
  try {
    return verifyToken(trimmed);
  } catch {
    return null;
  }
};

const getBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

// Seller / Admin only — uses accessToken cookie (never customerToken)
module.exports.authMiddleware = async (req, res, next) => {
  const { accessToken } = req.cookies;

  if (!accessToken) {
    return res.status(401).json({ error: "Please login first" });
  }

  try {
    const decodedToken = verifyToken(accessToken);
    if (!decodedToken.role) {
      return res.status(401).json({ error: "Please login first" });
    }
    req.role = decodedToken.role;
    req.id = decodedToken.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Customer only — Bearer header or customerToken cookie (never accessToken).
// If Bearer is stale, fall back to a valid cookie before rejecting.
module.exports.customerAuthMiddleware = async (req, res, next) => {
  const bearerToken = getBearerToken(req);
  const cookieToken = req.cookies.customerToken;

  const decodedToken =
    tryVerifyCustomerToken(bearerToken) || tryVerifyCustomerToken(cookieToken);

  if (!decodedToken) {
    if (!bearerToken && !cookieToken) {
      return res.status(401).json({ error: "Please login first" });
    }
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  if (decodedToken.role) {
    return res.status(401).json({ error: "Please login as customer" });
  }

  req.id = decodedToken.id;
  req.role = "customer";
  next();
};

// Admin only — must run after authMiddleware
module.exports.adminMiddleware = async (req, res, next) => {
  if (req.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};
