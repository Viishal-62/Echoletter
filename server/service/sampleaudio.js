import axios from "axios";
import Keys from "../config/Keys.js";

const apiUrl = "https://api.murf.ai/v1/speech/stream";
const apiKey = Keys.MURF_API_KEY;

export const playSampleAudio = async (req, res) => {
  const { text, voiceId } = req.body;
  try {
    if (!text || !voiceId) {
      return res.status(400).json({ message: "Invalid Request" });
    }
    const response = await axios.post(apiUrl, req.body, {
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      responseType: "stream",
    });
    res.setHeader("Content-Type", "audio/mpeg")
    res.setHeader("Transfer-Encoding", "chunked");
    response.data.pipe(res)
    console.log("Audio:");
    
  } catch (error) {
    console.error("error playing sample audio", error);
    return res.status(500).json({ message: "something went wrong" });
  }
};
