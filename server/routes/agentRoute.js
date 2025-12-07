import express from "express";
import { newsLetterService } from "../agent/agent.js";
import {isUserAuthenticated} from "../middleware/isAuthenticate.js"

const router = express.Router();

router.post("/news-letter", isUserAuthenticated,  newsLetterService);

export default router;
