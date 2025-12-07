import z from "zod";

import NewsLetter from "../models/NewsLetterModel.js"

//THis endpoint is only for testing purpose

const NewsItem = z.object({
  headline: z.string().describe("The headline of the news article."),
  summary: z.string().describe("A one-sentence summary of the article."),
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
 
});

export const saveNews = async (req, res) => {
  try {
    const payload = req.body;
    newsLetterSchema.parse(payload);
    res.status(200).json({
      success: true,
      message: "Validation successful! The payload matches the schema.",
    });
     const NL = await NewsLetter.create({
            userId,
            title,
            textSummary,
            audioURL,

     })
    return res.status(200).json({ message: "saved successfully", NL });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ errors: error.errors });
  }
};

export const getNewsletter = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "User is not authenticated",
        success: false,
      });
    }

  

  
    const newsLetters = await NewsLetter.find({ userId: req.user.id });

    

    return res.status(200).json({
      message: "Newsletters fetched successfully",
      success: true,
      data: newsLetters,
    });
  } catch (error) {
    console.error("Error in getNewsletter:", error);

    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

 