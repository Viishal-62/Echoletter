import { configDotenv } from "dotenv";

configDotenv();

let requiredKeys = [
    "PORT",
    "MONGO_URI",
    "JWT_SECRET",
   
    "TAVILY_API_KEY",
    "CLIENT_URL",
    "EMAIL_HOST",
    "EMAIL_PORT",
    "EMAIL_USER",
    "EMAIL_PASSWORD",
    "GEMINI_API_KEY",
    "MURF_API_KEY"
];

requiredKeys.forEach((key) => {
    if (!process.env[key]) {
        throw new Error(`Missing environment variable: ${key}`);
    }
});

let Keys = {
    PORT: process.env.PORT,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
   
    TAVILY_API_KEY: process.env.TAVILY_API_KEY,
    CLIENT_URL: process.env.CLIENT_URL,
    EMAIL_HOST: process.env.EMAIL_HOST,
    EMAIL_PORT: process.env.EMAIL_PORT,
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    MURF_API_KEY : process.env.MURF_API_KEY
}

export default Keys 