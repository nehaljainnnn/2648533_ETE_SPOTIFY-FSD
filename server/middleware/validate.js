import mongoose from "mongoose";
import { checkRule } from "../utils/ruleEngine.js";

const SORTS = ["best", "newest", "popular", "energy", "shuffle"];
const COVERS = ["mosaic", "green", "purple", "sunset", "ocean", "rose", "gold"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const bad = (res, message, extra = {}) => res.status(400).json({ message, ...extra });

// Checks only the rules part (used by the live preview)
export function validateRules(req, res, next) {
  const { rules, matchType = "all", limit = 25, sortBy = "best" } = req.body;
  if (!Array.isArray(rules) || rules.length === 0) return bad(res, "Add at least one rule or pick at least one option");
  if (rules.length > 10) return bad(res, "You can use up to 10 rules");
  for (let i = 0; i < rules.length; i++) {
    const problem = checkRule(rules[i]);
    if (problem) return bad(res, `Rule ${i + 1}: ${problem}`, { ruleIndex: i });
  }
  if (!["all", "any"].includes(matchType)) return bad(res, "matchType must be 'all' or 'any'");
  if (!SORTS.includes(sortBy)) return bad(res, `sortBy must be one of: ${SORTS.join(", ")}`);
  const n = Number(limit);
  if (Number.isNaN(n) || n < 5 || n > 50) return bad(res, "Number of songs must be between 5 and 50");
  next();
}

// Checks the whole SmartMix form
export function validatePlaylist(req, res, next) {
  const { name, description = "", tags = [], coverStyle = "mosaic", autoRefresh = true, mode = "quick" } = req.body;
  if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 60) return bad(res, "Name must be 3 to 60 characters long");
  if (typeof description !== "string" || description.length > 200) return bad(res, "Description can be at most 200 characters");
  if (!Array.isArray(tags) || tags.length > 5 || tags.some((t) => typeof t !== "string" || t.length > 20)) {
    return bad(res, "Use up to 5 tags of at most 20 characters each");
  }
  if (!COVERS.includes(coverStyle)) return bad(res, "Unknown cover style");
  if (typeof autoRefresh !== "boolean") return bad(res, "autoRefresh must be true or false");
  if (!["quick", "advanced"].includes(mode)) return bad(res, "mode must be quick or advanced");
  validateRules(req, res, next);
}

export function validateRegister(req, res, next) {
  const { name, email, password } = req.body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 40) return bad(res, "Name must be 2 to 40 characters", { field: "name" });
  if (typeof email !== "string" || !EMAIL.test(email.trim())) return bad(res, "Enter a valid email address", { field: "email" });
  if (typeof password !== "string" || password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return bad(res, "Password needs at least 6 characters with a letter and a number", { field: "password" });
  }
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body;
  if (typeof email !== "string" || !email.trim()) return bad(res, "Enter your email", { field: "email" });
  if (typeof password !== "string" || !password) return bad(res, "Enter your password", { field: "password" });
  next();
}

export function validateProfile(req, res, next) {
  const { name, favouriteLanguages = [] } = req.body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 40) return bad(res, "Name must be 2 to 40 characters", { field: "name" });
  if (!Array.isArray(favouriteLanguages) || favouriteLanguages.length > 6) return bad(res, "Pick up to 6 languages");
  next();
}

export function validatePasswordChange(req, res, next) {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== "string" || !currentPassword) return bad(res, "Enter your current password", { field: "currentPassword" });
  if (typeof newPassword !== "string" || newPassword.length < 6 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return bad(res, "New password needs at least 6 characters with a letter and a number", { field: "newPassword" });
  }
  next();
}

export function validateId(req, res, next) {
  const id = req.params.id || req.params.trackId;
  if (!mongoose.Types.ObjectId.isValid(id)) return bad(res, "Invalid id format");
  next();
}

export function validateBodyTrackId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.body.trackId)) return bad(res, "A valid trackId is required");
  next();
}
