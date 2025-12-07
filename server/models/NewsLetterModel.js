import mongoose, { Schema } from "mongoose";

//sub schema for a single news article 
const newsItemSchema = new Schema({
  headline: { type: String, required: true },
  summary: { type: String, required: true },
  source: { type: String, required: true },
  published_at: { type: String }
}, { _id: false }); // isse id assign nahi hogi

const topicArticleSchema = new Schema({
  topic: {type: String, required: true},
  articles: [newsItemSchema]
}, {_id: false});

const newsLetterSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  textSummary: {
    type: [topicArticleSchema],
    required: true,
  },
  audioURL: {
    type: String,
  },
  audioVersion: {
    type: String,
  },
  voicePreference: {
    voice_id: { type: String, default: "en-US-Ken"},
    style: { type: String, default: "Conversational" },
    multiNativeLocale: { type: String },
  },

 
}, {timestamps: true});

const NewsLetter =
  mongoose.models.NewsLetter || mongoose.model("NewsLetter", newsLetterSchema);

export default NewsLetter;

 


