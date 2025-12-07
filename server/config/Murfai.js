
// import WebSocket, { WebSocketServer } from "ws";
// import Keys from "./Keys.js";

// const MURF_WS = "wss://api.murf.ai/v1/speech/stream-input";
// const MURF_API_KEY = Keys.MURF_API_KEY;

// export function createMurfClient({ voicePreference = {}, text = "" } = {}) {
//   console.log("here is the voice preference", voicePreference);
  
//   const murfWs = new WebSocket(
//     `${MURF_WS}?api-key=${MURF_API_KEY}&sample_rate=44100&channel_type=MONO&format=WAV`
//   );

//   let readyResolve;
//   const readyPromise = new Promise((res) => (readyResolve = res));
//   let onAudio = null;
//   let onComplete = null;
//   let currentVoicePreference = voicePreference;
//   let isSynthesizing = false;
//   let isConnected = true;

//   const setOnAudio = (callback) => { onAudio = callback; };
//   const setOnComplete = (callback) => { onComplete = callback; };
  
//   const updateVoicePreference = (vp = {}) => {
//     currentVoicePreference = { ...currentVoicePreference, ...vp };
//     if (murfWs.readyState === WebSocket.OPEN) {
//       murfWs.send(JSON.stringify({
//         voice_config: {
//           voiceId: currentVoicePreference.voice_id || "en-US-amara",
//           style: currentVoicePreference.style || "Conversational",
//         }
//       }));
//     }
//   };

//   murfWs.on("open", () => {
//     console.log("Connected to Murf API");
//     isConnected = true;
//     // Send initial voice configuration
//     murfWs.send(JSON.stringify({
//       voice_config: {
//         voiceId: currentVoicePreference.voice_id || "en-US-amara",
//         style: currentVoicePreference.style || "Conversational",
//       }
//     }));
//     readyResolve();
//   });

//   murfWs.on("message", (msg) => {
//     try {
//       const data = JSON.parse(msg.toString());
//       console.log("Murf message:", data.status || "audio_chunk");
      
//       if (data.audio && onAudio) {
//         onAudio(data.audio);
//       }
//       if (data.status === "started") {
//         console.log("Murf synthesis started");
//         isSynthesizing = true;
//       }
//       if (data.status === "completed") {
//         console.log("Murf synthesis completed");
//         isSynthesizing = false;
//         if (onComplete) {
//           onComplete();
//         }
        
//       }
//     } catch (e) {
//       console.warn("Non-JSON Murf message:", msg.toString());
//     }
//   });

//   murfWs.on("close", () => {
//     console.log("Murf WS closed");
//     isConnected = false;
//     isSynthesizing = false;
//   });
  
//   murfWs.on("error", (err) => {
//     console.error("Murf WS error:", err);
//     isConnected = false;
//     isSynthesizing = false;
//   });

//   return {
//     readyPromise,
//     sendText: async (textToSend = text, end = true) => {
//       await readyPromise;
//       if (murfWs.readyState === WebSocket.OPEN) {
//         murfWs.send(JSON.stringify({ text: textToSend, end }));
//         console.log("Sent text to Murf:", textToSend.substring(0, 100) + "...");
//         isSynthesizing = true;
//       } else {
//         throw new Error("Murf WS is not open yet.");
//       }
//     },
//     setOnAudio,
//     setOnComplete,
//     updateVoicePreference,
//     isSynthesizing: () => isSynthesizing,
//     isConnected: () => isConnected,
//     close: () => {
//       if (murfWs.readyState !== WebSocket.CLOSED) {
//         console.log("Closing Murf connection");
//         murfWs.close();
//       }
//       isConnected = false;
//       isSynthesizing = false;
//     }
//   };
// }

// export function createMurfWsServer({ port = 8080 } = {}) {
//   const wss = new WebSocketServer({ port });

//   wss.on("connection", (clientWs) => {
//     console.log("Frontend client connected");

//     let murfClient = null;
//     let clientActive = true;
 
//     const initializeMurfClient = (voicePreference = {}) => {
//       if (murfClient) {
//         murfClient.close();
//       }

//       murfClient = createMurfClient({ voicePreference });
      
//       murfClient.setOnAudio((audioBase64) => {
//         if (clientWs.readyState === WebSocket.OPEN && clientActive) {
//           clientWs.send(JSON.stringify({ 
//             type: "audio", 
//             audio: audioBase64 
//           }));
//         }
//       });

//       murfClient.setOnComplete(() => {
//         if (clientWs.readyState === WebSocket.OPEN && clientActive) {
//           clientWs.send(JSON.stringify({ 
//             type: "synthesis_complete" 
//           }));
//         }
//       });

//       murfClient.readyPromise.then(() => {
//         if (clientWs.readyState === WebSocket.OPEN && clientActive) {
//           clientWs.send(JSON.stringify({ type: "ready" }));
//         }
//       }).catch(err => {
//         console.error("Murf client ready error:", err);
//       });

//       return murfClient;
//     };
 
//     clientWs.on("message", async (raw) => {
//       try {
//         const data = JSON.parse(raw.toString());
//         console.log("Received from client:", data.type);

//         if (data.type === "speak" && data.text) {
//           clientActive = true;
          
     
//           if (!murfClient || !murfClient.isConnected()) {
//             murfClient = initializeMurfClient(data.voicePreference || {});
//           } else {
//             murfClient.updateVoicePreference(data.voicePreference || {});
//           }

    
//           await murfClient.readyPromise;
 
//           await murfClient.sendText(data.text, true);
//         }
//       } catch (err) {
//         console.error("Error handling client message:", err);
        
//         // Send error back to client
//         if (clientWs.readyState === WebSocket.OPEN && clientActive) {
//           clientWs.send(JSON.stringify({ 
//             type: "error", 
//             message: "Failed to process audio request: " + err.message 
//           }));
//         }
//       }
//     });

//     // Handle client disconnection
//     clientWs.on("close", () => {
//       console.log("Frontend client disconnected");
//       clientActive = false;
//       if (murfClient) {
//         murfClient.close();
//       }
//     });
    
//     clientWs.on("error", (err) => {
//       console.error("Frontend client error:", err);
//       clientActive = false;
//       if (murfClient) {
//         murfClient.close();
//       }
//     });
 
//     if (clientWs.readyState === WebSocket.OPEN) {
//       clientWs.send(JSON.stringify({ 
//         type: "connected", 
//         message: "Connected to audio server" 
//       }));
//     }
//   });

//   console.log(`🎤 Murf WS Server running on ws://localhost:${port}`);
//   return wss;
// }


import WebSocket, { WebSocketServer } from "ws";
import Keys from "./Keys.js";
import NewsLetter from "../models/NewsLetterModel.js";// Mongoose model

const MURF_WS = "wss://api.murf.ai/v1/speech/stream-input";
const MURF_API_KEY = Keys.MURF_API_KEY;

 function createMurfClient({ voicePreference = {}, text = "" } = {}) {
  const murfWs = new WebSocket(
    `${MURF_WS}?api-key=${MURF_API_KEY}&sample_rate=44100&channel_type=MONO&format=WAV`
  );

  let readyResolve;
  const readyPromise = new Promise((res) => (readyResolve = res));
  let onAudio = null;
  let onComplete = null;
  let currentVoicePreference = voicePreference;
  let isSynthesizing = false;
  let isConnected = true;

  const setOnAudio = (callback) => { onAudio = callback; };
  const setOnComplete = (callback) => { onComplete = callback; };
  
  const updateVoicePreference = (vp = {}) => {
    currentVoicePreference = { ...currentVoicePreference, ...vp };
    if (murfWs.readyState === WebSocket.OPEN) {
      murfWs.send(JSON.stringify({
        voice_config: {
          voiceId: currentVoicePreference.voice_id || "en-US-amara",
          style: currentVoicePreference.style || "Conversational",
        }
      }));
    }
  };

  murfWs.on("open", () => {
    console.log("Connected to Murf API");
    isConnected = true;
    murfWs.send(JSON.stringify({
      voice_config: {
        voiceId: currentVoicePreference.voice_id || "en-US-amara",
        style: currentVoicePreference.style || "Conversational",
      }
    }));
    readyResolve();
  });

  murfWs.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      if (data.audio && onAudio) onAudio(data.audio);
      if (data.status === "started") isSynthesizing = true;
      if (data.status === "completed") {
        isSynthesizing = false;
        if (onComplete) onComplete();
      }
    } catch (e) {
      console.warn("Non-JSON Murf message:", msg.toString());
    }
  });

  murfWs.on("close", () => { isConnected = false; isSynthesizing = false; });
  murfWs.on("error", () => { isConnected = false; isSynthesizing = false; });

  return {
    readyPromise,
    sendText: async (textToSend = text, end = true) => {
      await readyPromise;
      if (murfWs.readyState === WebSocket.OPEN) {
        murfWs.send(JSON.stringify({ text: textToSend, end }));
        isSynthesizing = true;
      } else throw new Error("Murf WS is not open yet.");
    },
    setOnAudio,
    setOnComplete,
    updateVoicePreference,
    isSynthesizing: () => isSynthesizing,
    isConnected: () => isConnected,
    close: () => { if (murfWs.readyState !== WebSocket.CLOSED) murfWs.close(); isConnected = false; isSynthesizing = false; }
  };
}

export function createMurfWsServer({ port = 8080 } = {}) {
  const wss = new WebSocketServer({ port });

  wss.on("connection", (clientWs) => {
    let murfClient = null;
    let clientActive = true;

    const initializeMurfClient = (voicePreference = {}) => {
      if (murfClient) murfClient.close();
      murfClient = createMurfClient({ voicePreference });

      murfClient.setOnAudio((audioBase64) => {
        if (clientWs.readyState === WebSocket.OPEN && clientActive) {
          clientWs.send(JSON.stringify({ type: "audio", audio: audioBase64 }));
        }
      });

      murfClient.setOnComplete(() => {
        if (clientWs.readyState === WebSocket.OPEN && clientActive) {
          clientWs.send(JSON.stringify({ type: "synthesis_complete" }));
        }
      });

      murfClient.readyPromise.then(() => {
        if (clientWs.readyState === WebSocket.OPEN && clientActive) {
          clientWs.send(JSON.stringify({ type: "ready" }));
        }
      });

      return murfClient;
    };

    clientWs.on("message", async (raw) => {
      try {
        const data = JSON.parse(raw.toString());
        clientActive = true;

        let text = data.text || null;
        let voicePreference = data.voicePreference || {};

        // If newsletterId is passed instead of text

        console.log(data)
        if (!text && data.newsletterId) {
          const newsletter = await NewsLetter.findById(data.newsletterId);
          if (!newsletter) throw new Error("Newsletter not found");
          text = newsletter.audioVersion || "Hello! Sample text since audioVersion is empty.";
          voicePreference = newsletter.voicePreference || { voice_id: "en-US-amara", style: "Conversational" };
        }

        if (!murfClient || !murfClient.isConnected()) {
          murfClient = initializeMurfClient(voicePreference);
        } else {
          murfClient.updateVoicePreference(voicePreference);
        }

        await murfClient.readyPromise;
        await murfClient.sendText(text, true);

      } catch (err) {
        if (clientWs.readyState === WebSocket.OPEN && clientActive) {
          clientWs.send(JSON.stringify({ type: "error", message: err.message }));
        }
      }
    });

    clientWs.on("close", () => { clientActive = false; if (murfClient) murfClient.close(); });
    clientWs.on("error", () => { clientActive = false; if (murfClient) murfClient.close(); });

    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: "connected", message: "Connected to audio server" }));
    }
  });

  console.log(`🎤 Murf WS Server running on ws://localhost:${port}`);
  return wss;
}
