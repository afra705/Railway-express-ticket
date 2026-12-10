
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";
import { GoogleGenAI } from "@google/genai";
import { buildChatPrompt } from "./chat.faq.ts";
import { loadChatContext } from "./chat.context.ts";

export const chatRouter = Router();

const env = getGeminiKey();
// console.log("Loaded Gemini Model:", env.gemini_model);
const ai = new GoogleGenAI({
  apiKey: env.gemini_api_key,
});

chatRouter.post("/", async (req, res) => {
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) {
    res.status(400).send({
      success: false,
      message: "A chat message is required.",
    });
    return;
  }

  try {
    const accountContext = await loadChatContext(req.headers.cookie).catch(
      (error) => {
        console.error("Chat context error:", error);
        return null;
      }
    );

    const interaction = await ai.interactions.create(
      {
        model: env.gemini_model!,
        input: buildChatPrompt(message, accountContext),
      },
      { maxRetries: 0, timeout: 30_000 }
    );

    res.status(200).send({
      success: true,
      message: interaction.output_text,
    });
  } catch (error) {
    console.error("Gemini Error:", error);

    if (error instanceof Error) {
      console.error("Error Message:", error.message);
      console.error("Error Name:", error.name);
    }

    // Gemini reports quota and rate limits as 429. Surface that distinctly
    // instead of the generic "unavailable" message.
    const status = (error as { status?: number }).status === 429 ? 429 : 503;

    res.status(status).send({
      success: false,
      message:
        status === 429
          ? "The assistant has reached its request limit. Please try again later."
          : "AI service is temporarily unavailable.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

chatRouter.get("/general", async (req, res) => {
  try {
    const interaction = await ai.interactions.create({
      model: env.gemini_model!,
      input: "How does Earth rotate?",
    });

    console.log(interaction.output_text);

    res.status(200).send({
      success: true,
      message: interaction.output_text,
    });
  } catch (error) {
    console.error("Gemini Error:", error);

    if (error instanceof Error) {
        console.error("Error Message:", error.message);
        console.error("Error Name:", error.name);
    }

    res.status(503).send({
        success: false,
        message: "AI service is temporarily unavailable.",
        error: error instanceof Error ? error.message : "Unknown error",
    });
}
});

chatRouter.get('/stream', async(req,res)=>{
    console.log("General Route Model:", env.gemini_model);
    res.setHeader('Content-Type', 'text/plain')

     const stream = await ai.interactions.create({
      model: env.gemini_model!,
      input: "How does Earth rotate?",
      stream: true,
    });

    for await (const event of stream){
        console.log(event);
        
    }

    console.log('streaming completed');
    
    res.end()
})