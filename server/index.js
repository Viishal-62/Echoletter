// index.js
import express from "express";
import connectDB from "./config/db.js";
import { config } from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

// Routes
import { authRouter } from "./routes/authRoute.js";
import agentNewsLetter from "./routes/agentRoute.js";
import newsLetterRoutes from "./routes/NewsLetterRoutes.js";
import { userRouter } from "./routes/userPrefRoute.js";

// Services
import { sendNewsletterToUser, scheduleDailyNewsletters } from "./service/newsSchedule.js";

// Keys
import Keys from "./config/Keys.js";
import { createMurfWsServer } from "./config/Murfai.js";



config();

const app = express();
const PORT = Keys.PORT || 3000;
 
app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: Keys.CLIENT_URL,
    credentials: true,
  })
);

 
app.use("/auth", authRouter);
app.use("/create", agentNewsLetter);
app.use("/user", userRouter);
app.use("/newsletter", newsLetterRoutes);

 
app.get("/", (_, res) => {
  res.send("Server is up ✅");
});
 
app.listen(PORT, async () => {
  await connectDB();
  console.log(`🚀 Express server running at http://localhost:${PORT}`);

  // Start newsletter cron jobs
  scheduleDailyNewsletters();
  sendNewsletterToUser();

  
  createMurfWsServer({ port: 8080 });
  console.log(`🎤 Murf WS Server running on ws://localhost:${8080}`);
});
