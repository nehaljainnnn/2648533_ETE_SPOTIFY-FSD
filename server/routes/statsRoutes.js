import { Router } from "express";
import { getStats, getHistory } from "../controllers/statsController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/stats", protect, getStats);
router.get("/history", protect, getHistory);

export default router;
