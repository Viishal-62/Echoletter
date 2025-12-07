import User from "../models/userModel.js";
import UserPref from "../models/userPref.js";

export const setPreferences = async (req, res) => {
  const userId = req.user?.id;

  console.log("userId", userId);

  console.log(req.user);
  const { topics, voicePreference, language, frequency, sendEmailInLanguage } =
    req.body;

  console.log(req.body);
  

  if (!topics || !Array.isArray(topics) || topics.length === 0) {
    return res.status(404).json({
      message: "Please select atleast one topic",
    });
  }

  //create or update userPref
  try {
    const user = await User.findById(userId);

    console.log("user", user?.userPrefId, user?.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    //countdown
    let dayLeft = 0;
    if(frequency === 'Weekly'){
       dayLeft = 6;
    }

    const userPref = await UserPref.findOneAndUpdate(
      { userId: userId },
      {
        $set: {
          userId,
          topics,
          frequency,
          language,
          newsInLanguage: sendEmailInLanguage,
          voicePreference,
          dayLeft,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    //link userPrefId back to the user
    if (!user.userPrefId) {
      user.userPrefId = userPref._id;
      await user.save();
    }

    return res.status(201).json({
      message: "Userpref set successfully",
      payload: null,
    });
  } catch (error) {
    console.error("error whle setting user pref", error?.message);
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
 

export const getPreferences = async (req, res) => {
  try {
    
    if (!req.user) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

   
    const userPref = await UserPref.findOne({
      userId: req.user.id,
    });

    if (!userPref) {
      return res.status(404).json({
        message: "User preferences not found",
      });
    }
 
    return res.status(200).json({
      message: "User preferences fetched successfully",
      data: userPref,
    });
  } catch (error) {
    console.error("Error while getting user preferences:", error?.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

