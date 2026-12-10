import User from "../models/User.js";
import SmartPlaylist from "../models/SmartPlaylist.js";
import Feedback from "../models/Feedback.js";
import PlayHistory from "../models/PlayHistory.js";
import asyncHandler from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";
import { buildTrackList } from "../utils/playlistBuilder.js";
import { TEMPLATES, quickToRules } from "../utils/ruleEngine.js";

// Every new account starts with two SmartMixes so the library is not empty
async function createStarterMixes(userId) {
  for (const id of ["party", "romantic"]) {
    const t = TEMPLATES.find((x) => x.id === id);
    const rules = quickToRules(t.quick);
    const { items } = await buildTrackList(userId, { rules, matchType: "all", limit: 25, sortBy: t.sortBy });
    await SmartPlaylist.create({
      owner: userId, name: t.name, description: t.description, tags: t.tags, mode: "quick", quick: t.quick,
      rules, sortBy: t.sortBy, coverStyle: t.coverStyle, tracks: items.map((i) => i.track._id),
    });
  }
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) return res.status(409).json({ message: "An account with this email already exists", field: "email" });
  const user = await User.create({ name: name.trim(), email, password });
  await createStarterMixes(user._id);
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase().trim() }).select("+password");
  if (!user || !(await user.checkPassword(req.body.password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  res.json({ token: signToken(user), user: user.toPublic() });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toPublic() });
});

// PUT /api/auth/me
export const updateMe = asyncHandler(async (req, res) => {
  req.user.name = req.body.name.trim();
  req.user.favouriteLanguages = req.body.favouriteLanguages || [];
  await req.user.save();
  res.json({ user: req.user.toPublic() });
});

// PUT /api/auth/password
export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.checkPassword(req.body.currentPassword))) {
    return res.status(400).json({ message: "Current password is wrong", field: "currentPassword" });
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: "Password changed" });
});

// DELETE /api/auth/me  -> removes the account and everything that belongs to it
export const deleteMe = asyncHandler(async (req, res) => {
  const id = req.user._id;
  await Promise.all([SmartPlaylist.deleteMany({ owner: id }), Feedback.deleteMany({ user: id }), PlayHistory.deleteMany({ user: id })]);
  await User.findByIdAndDelete(id);
  res.json({ message: "Your account was deleted" });
});
