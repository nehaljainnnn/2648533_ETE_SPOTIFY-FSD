import { Router } from "express";
import { register, login, me, updateMe, changePassword, deleteMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validateRegister, validateLogin, validateProfile, validatePasswordChange } from "../middleware/validate.js";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.route("/me").get(protect, me).put(protect, validateProfile, updateMe).delete(protect, deleteMe);
router.put("/password", protect, validatePasswordChange, changePassword);

export default router;
