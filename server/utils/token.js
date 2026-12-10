import jwt from "jsonwebtoken";

const secret = () => process.env.JWT_SECRET || "dev-only-secret-change-me";

export const signToken = (user) => jwt.sign({ id: String(user._id) }, secret(), { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
export const verifyToken = (token) => jwt.verify(token, secret());
