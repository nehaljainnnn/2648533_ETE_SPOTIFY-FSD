import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
    password: { type: String, required: true, minlength: 6, select: false }, // stored as a bcrypt hash
    favouriteLanguages: [{ type: String }],
  },
  { timestamps: true }
);

// Hash the password before saving (only when it was changed)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send the password hash back to the browser
userSchema.methods.toPublic = function () {
  return { _id: this._id, name: this.name, email: this.email, favouriteLanguages: this.favouriteLanguages, createdAt: this.createdAt };
};

export default mongoose.model("User", userSchema);
