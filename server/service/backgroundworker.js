import { Worker } from "bullmq";
import IORedis from "ioredis";
import { newsLetterService } from "../agent/agent.js";
import connectDB from "../config/db.js";
import { transporter } from "./SendEmail.js";
import { echoLetter } from "./newsLetter.js";
import Keys from "../config/Keys.js";

const connection = new IORedis({
  host: "localhost",
  port: 6379,
  maxRetriesPerRequest: null,
});

connectDB();

//Process one user's newsletter generation
const worker = new Worker(
  "newsletter",
  async (job) => {
    const userPref = job.data;
    const voicePref = userPref.voicePreference;
    console.log(`\nProcessing job ${job.id} for user ${userPref.userId}`);
    console.log(
      `Topics: ${userPref.topics.join(", ")} | Language: ${userPref.language}`
    );

    const query = `Generate and save a newsletter for user with userId '${userPref.userId} and voice '${voicePref}'`;

    const result = await newsLetterService(
      query,
      userPref.topics,
      userPref.language,
      voicePref
    );

    //delay next job until llm done his work for past user
    console.log(`   Agent result for user ${userPref.userId}:`, result.data);
    return { status: "Complete", userId: userPref.userId };
  },
  { connection, concurrency: 1 }
);

worker.on("completed", (job, result) =>
  console.log(`✅ Job ${job.id} completed. Result:`, result)
);
worker.on("failed", (job, err) =>
  console.log(`❌ Job ${job.id} failed: ${err.message}`)
);

console.log("📰 Newsletter worker is running and waiting for jobs...");

// Job will pass one by one as user and llm will create a newsetter and save it to the db
// next step // one more cron job to get all the latest newsletter and send to the email of each user

const emailWorker = new Worker("emailQ", async (job) => {
  const newsletter = job.data;
  const endUser = newsletter.userId;
  if (!endUser) {
    throw new Error(`Newsletter ${newsletter._id} is missing a user.`);
  }
  console.log("endUserData", endUser);
  console.log(`\nProcessing job ${job.id} for user ${endUser.email}`);

   transporter.sendMail({
    from: Keys.EMAIL_HOST,
    to: endUser.email,
    subject: "Echoletter",
    html: echoLetter(newsletter),
  });
}, {connection, concurrency: 1});

emailWorker.on("completed", (job, result) =>
  console.log(`✅ Job ${job.id} completed. Result:`, result)
);

emailWorker.on("failed", (job, err) =>
  console.log(`❌ Job ${job.id} failed: ${err.message}`)
);
