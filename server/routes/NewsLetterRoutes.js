import express from "express";
import { isUserAuthenticated } from "../middleware/isAuthenticate.js";
import { getNewsletter, saveNews } from "../controllers/newsLetterController.js";

const router = express.Router();


router.get("/my-newsletter", isUserAuthenticated , getNewsletter);
router.post('/news',  isUserAuthenticated , saveNews);

export default router;