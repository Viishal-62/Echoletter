 
import { createMurfClient } from "../config/Murfai.js";

export const playAudio = async(req,res) =>{
    try {
        let {voicePreferences , text} = req.body;

        if(!voicePreferences || !text){
            return res.status(400).json({
                success : false,
                message : "Both field are required"
            })
        }

       const client = new createMurfClient({
           voicePreference : voicePreferences,
           text :text
       });



    
    }catch(e){
        console.log("something went wrong with playaudio" , e)
    }
}