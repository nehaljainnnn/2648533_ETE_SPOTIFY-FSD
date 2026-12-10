import User from "../models/User.js";
import { verifyToken } from "../utils/token.js";

const readToken = (req) => {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
};

// Blocks the request unless a valid login token is sent
export async function protect(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "Please log in to continue" });
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }
  try {
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "This account no longer exists" });
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Adds req.user when a token is present, but lets guests through
export async function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await User.findById(verifyToken(token).id);
    } catch {
      req.user = null;
    }
  }
  next();
}
