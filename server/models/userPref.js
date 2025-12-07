import mongoose, { Schema } from "mongoose";

const userPrefSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User",
  },

  topics: {
    type: [String],
    enum: [
      "Technology",
      "Business",
      "Sports",
      "Entertainment",
      "Science",
      "Health",
      "Politics",
      "Environment",
    ],
    default: ["Technology"],
    required: true,
  },

  voicePreference: {
    voice_id: { type: String, required: true },
    style: { type: String, default: "Conversational" },
    multiNativeLocale: { type: String },
  },

  // flag: {
  //   letterTobeSend: false,
  // },

  frequency: {
    type: String,
    enum: ["Daily", "Weekly"],
    default: "Daily",
  },
  language: {
    type: String,
    enum: [
      "English",
      "Hindi",
      "Marathi",
      "Tamil",
      "Bengali",
      "punjabi",
      "gujrati",
      "Malayalam",
    ],
    default: "English",
  },

  newsInLanguage: {
    type: Boolean,
    default: false,
  },

  dayLeft: {
    type: Number,
    default: 0,
  },

  firstTime: {
    type: Boolean,
    default: false,
  },
});

const UserPref =
  mongoose.models.UserPref || mongoose.model("UserPref", userPrefSchema);

export default UserPref;
