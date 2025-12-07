import cron from "node-cron";
import UserPref from "../models/userPref.js";
import { emailQueue, newsletterQueue } from "./bullMQ.js";
import NewsLetter from "../models/NewsLetterModel.js";

/*fetch all user who has daily frequency and return userId, topics, language, voiceId
It should run every day 8AM IST(Indian standard Time)
perform BullMq background job to process every single user to LLM so llm can generate newsletter according to each user prefrences 
*/
export const scheduleDailyNewsletters = () => {
  cron.schedule(
    "0 8 * * *",
    async () => {
      console.log(
        "✅ Cron job started: Fetching users for daily newsletters..."
      );

      try {
        //fetch all the user filter 0 dayLeft group by weekly 
        // update weekly user to dayLeft+1, if 0 then dayLeft: 6 
        //select all the daily user and weeklyuser who has 0 dayLeft
        const dailyUsersPrefs = await UserPref.find({
          dayLeft: 0,
        })
          .select("topics language voicePreference userId")
          .lean();
        if (dailyUsersPrefs.length === 0) {
          console.log("No users found for daily newsletters today.");
          return;
        }
        console.log(
          `Found ${dailyUsersPrefs.length}  users. Adding to the queue...`
        );
        console.log("dailyUsers", dailyUsersPrefs);

        //Add a job to the queue for each user
        for (const userPref of dailyUsersPrefs) {
          await newsletterQueue.add("generateNewsletter", userPref, {
            jobId: userPref.userId.toString(),
            removeOnComplete: true,
            removeOnFail: 10
          });
        }
        console.log("✅ All users have been added to the newsletter queue.");
        //Reset Weekly users
        await UserPref.updateMany(
           {frequency: "Weekly", dayLeft: 0},
           {$set: {dayLeft: 6}}
        )
        //Decrement the counter for weekly user
        await UserPref.updateMany(
          {dayLeft: {$gt: 0}},
          {$inc: {dayLeft: -1}}
        )
      } catch (error) {
        console.error("❌ Error during cron job execution:", error?.message);
      }
    },
    { timezone: "Asia/Kolkata" }
  );
};

export const sendNewsletterToUser = () => {
  cron.schedule(
    "0 8 * * *",
    async () => {
      console.log("✅ Cron job started: Sending newsletter to user Email...");
      try {
        // start of day
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        //end of day
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const newsLetterToSend = await NewsLetter.find({
          createdAt: {
            $gte: startOfDay,
            $lte: endOfDay,
          },
        }).populate("userId", "name email").lean();
        console.log("newsletter", newsLetterToSend);

        if (newsLetterToSend.length === 0) {
          console.log("No newsletters found to send today.");
          return;
        }
        console.log(`Found ${newsLetterToSend.length} newsletters to send.`);
        //Add to queue
        for (const newsletter of newsLetterToSend) {
          if (newsletter.userId) {
            console.log(`Preparing to send to ${newsletter.userId.email}`);
            //malik pura newsletter bhej rha hun mongoose doc
            await emailQueue.add("sendMail", newsletter, {
              removeOnComplete: true,
              removeOnFail: 0,
            });
          }
        }
      } catch (error) {
        console.error("Error during send email cron job execution:", error);
      }
    },
    { timezone: "Asia/Kolkata" }
  );
};
