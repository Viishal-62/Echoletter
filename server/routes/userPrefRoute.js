import { Router } from "express";
import { setPreferences, getPreferences } from "../controllers/userPrefController.js";
import {isUserAuthenticated} from "../middleware/isAuthenticate.js"
import { saveNews } from "../controllers/newsLetterController.js";
import { playSampleAudio } from "../service/sampleaudio.js";

export const userRouter = Router();

userRouter.post('/set-pref', isUserAuthenticated, setPreferences)
userRouter.get('/get-pref', isUserAuthenticated,  getPreferences)
userRouter.post('/sample_audio',  playSampleAudio)
