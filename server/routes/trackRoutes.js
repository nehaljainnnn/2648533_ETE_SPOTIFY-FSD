import { Router } from "express";
import { getTracks, getMeta, getTrending, getTrackById, markPlayed } from "../controllers/trackController.js";
import { validateId } from "../middleware/validate.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", getTracks);
router.get("/meta", getMeta); // fixed paths must come before "/:id"
router.get("/trending", getTrending);
router.get("/:id", validateId, getTrackById);
router.patch("/:id/play", validateId, optionalAuth, markPlayed);

export default router;
