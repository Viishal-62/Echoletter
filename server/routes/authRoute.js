import { Router } from "express";
import { checkAuth, login, logout, signup } from "../controllers/userController.js";
import {isUserAuthenticated} from "../middleware/isAuthenticate.js"

export const authRouter = Router();

authRouter.post('/signup', signup);
authRouter.post('/login', login);
authRouter.post('/logout', logout)

authRouter.get('/me', isUserAuthenticated , checkAuth )