import { Router } from "express";
import {
  previewPlaylist, getPlaylists, getPlaylistById, createPlaylist,
  updatePlaylist, refreshPlaylist, duplicatePlaylist, deletePlaylist,
} from "../controllers/playlistController.js";
import { validateRules, validatePlaylist, validateId } from "../middleware/validate.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.post("/preview", optionalAuth, validateRules, previewPlaylist);

router.use(protect); // everything below needs a logged in user
router.route("/").get(getPlaylists).post(validatePlaylist, createPlaylist);
router.route("/:id").get(validateId, getPlaylistById).put(validateId, validatePlaylist, updatePlaylist).delete(validateId, deletePlaylist);
router.post("/:id/refresh", validateId, refreshPlaylist);
router.post("/:id/duplicate", validateId, duplicatePlaylist);

export default router;
