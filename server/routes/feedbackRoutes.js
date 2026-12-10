import { Router } from "express";
import { getFeedback, setFeedback, removeFeedback } from "../controllers/feedbackController.js";
import { validateId, validateBodyTrackId } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", getFeedback);
router.post("/", validateBodyTrackId, setFeedback);
router.delete("/:trackId", validateId, removeFeedback);

export default router;
