import { tool } from "@langchain/core/tools";
import { tavily } from "@tavily/core";
import z from "zod";
import User from "../models/userModel.js";
import Keys from "../config/Keys.js";
import { config } from "dotenv";
import NewsLetter from "../models/NewsLetterModel.js";

config();

const tavilyClient = tavily({
  apiKey: Keys.TAVILY_API_KEY,
});

export const getNewsTool = tool(
  async ({ topics }) => {
    console.log("topics", topics);
    let allResultsContent = [];

    try {
      for (const topic of topics) {
        const query = `latest news or articles  on ${topic}`;
        console.log(`searching for: ${query}`);
        const response = await tavilyClient.search(query, {
          maxResults: 5,
        });
        if (response.results && response.results.length > 0) {
          const topicContent = response.results
            .map((result) => result.content)
            .join("\n\n---\n\n");
          allResultsContent.push(
            `Results for topic "${topic}": \n${topicContent}`
          );
        }
      }
      if (allResultsContent.length === 0) {
        return "No news found for the given topics.";
      }
      const finalResult = allResultsContent.join(
        "\n\n====================\n\n"
      ); // Separator for topics
      console.log("✅ GET NEWS TOOL finalResult length:", finalResult.length);
      return finalResult;
    } catch (error) {
      console.error("News search error:", error);
      return "Unable to search news at this time. Please try again later.";
    }
  },
  {
    name: "get_news",
    description:
      "Useful for searching news and articles . You can search by a list of topics.",
    schema: z.object({
      topics: z
        .array(z.string())
        .describe("A list of topics to search for news on."),
    }),
  }
);

const NewsItem = z.object({
  headline: z.string().describe("The headline of the news article."),
  summary: z.string().describe("A two-three sentence summary of the article."),
  source: z.string().describe("The source of the news (e.g., BBC, Reuters)."),
  published_at: z
    .string()
    .optional()
    .describe(
      "The publication date of the article in ISO format (e.g., 2025-10-10T10:00:00Z)."
    ),
});

const TopicArticles = z.object({
  topic: z
    .string()
    .describe("The category of the news (e.g., 'tech', 'sports')."),
  articles: z
    .array(NewsItem)
    .describe("A list of news articles for this topic."),
});

const newsLetterSchema = z.object({
  userId: z
    .string()
    .describe(
      "The mongoose ObjectIdd of the user for whom the newsletter is being created."
    ),
  title: z
    .string()
    .describe(
      "A compelling title for the newsletter, summarizing the main topics."
    ),
  textSummary: z
    .array(TopicArticles)
    .describe("An  array of topics each containing its list of news articles"),

  audioVersion: z
    .string()
    .describe(
      "A newsletter in audio narrative format so MurfAI voice model can speak."
    ),

  voicePreference: z.object({
    voice_id: z
      .string()
      .describe("The preferred voiceId for the user (e.g., 'en-US-amara')."),
    style: z
      .string()
      .describe("The preferred voice style default is 'Conversational' "),
       multNativeLocale: z
    .string()
    .describe("language can speak voice Model (eg., 'fr-FR')"),
  })
 
});

export const storeNewsLetter = tool(
  async ({ userId, title, textSummary, voicePreference, audioVersion}) => {
    console.log("calling store_newsletter");
    console.log("audioVersion", audioVersion);
    try {
      const user = await User.findById(userId);
      if (!user) {
        return `Error: User with ID ${userId} not found. Cannot save newsletter.`;
      }

      const tempNewsletter = new NewsLetter();
      const newsletterId = tempNewsletter._id;
      console.log("newsletterID", newsletterId);
      const audioURL = `http://localhost:5173/listen?newsletterid=${newsletterId}`

      const newsletter = await NewsLetter.create({
        _id: newsletterId,
        userId,
        title,
        textSummary,
        audioURL,
        voicePreference,
        audioVersion
      });

      console.log("✅ Newsletter save for UserId", userId, newsletter);
      return "Newsletter has been successfully created and saved to the database.";
    } catch (error) {
      console.error("Error while saving newsletter", error?.message);
      return `Error: Failed to save the newsletter to the database. Details: ${error?.message}`;
    }
  },
  {
    name: "store_newsletter",
    description:
      "Saves the generated newsletter content to the database for a specific user. This is the final step after creating the JSON summary.",
    schema: newsLetterSchema,
  }
);

export default tavilyClient;
