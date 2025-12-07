import { ChatGroq } from "@langchain/groq";

import {
  END,
  MemorySaver,
  MessagesAnnotation,
  StateGraph,
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { HumanMessage } from "@langchain/core/messages";
import { getPrompt } from "./prompt.js";
import { getNewsTool, storeNewsLetter } from "./tools.js";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import keys from "../config/Keys.js";

import Keys from "../config/Keys.js";
const tools = [getNewsTool, storeNewsLetter];
const toolNode = new ToolNode(tools);

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash",
  apiKey: Keys.GEMINI_API_KEY,
  temperature: 0,
  maxRetries: 2,
}).bindTools(tools);

async function callModel(state) {
  const { messages } = state;
  const response = await model.invoke(messages);
  // console.log("CALLMODEL messages ", messages);
  return { messages: [response] };
}

function shouldContinue(state) {
  const { messages } = state;
  const lastMessage = messages[messages.length - 1];
  if (lastMessage.tool_calls?.length) {
    return "tools";
  }
  return "__end__";
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addEdge("__start__", "agent")
  .addNode("tools", toolNode)
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue);

const app = workflow.compile();

export async function newsLetterService(
  query,
  topics,
  language,
  voicePreference
) {
  try {
    const userQuery = query;

    if (!userQuery) {
      return;
    }
    const finalState = await app.invoke({
      messages: [
        {
          role: "system",
          content: getPrompt(topics, language, voicePreference),
        },
        new HumanMessage(userQuery),
      ],
    });

    return {
      data: finalState.messages[finalState.messages.length - 1]?.content,
    };
  } catch (error) {
    console.error("Agent fata", error);
    return { data: "Sashiburidana Zenitsu" };
  }
}
