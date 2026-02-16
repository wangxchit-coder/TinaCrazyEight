
import { GoogleGenAI } from "@google/genai";
import { Card, Suit } from "../types";

// Always use the named parameter and direct process.env.API_KEY access as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStrategicAdvice = async (
  playerHand: Card[],
  topCard: Card,
  activeSuit: Suit
) => {
  try {
    // Using ai.models.generateContent directly to query both model and prompt
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I am playing Crazy Eights.
      My hand: ${playerHand.map(c => `${c.rank} of ${c.suit}`).join(', ')}.
      Top card on discard pile: ${topCard.rank} of ${topCard.suit}.
      Current active suit: ${activeSuit}.
      The goal is to get rid of all my cards.
      Rules: I can play a card if it matches the current suit or current rank.
      An '8' is a wild card and can be played on anything.
      Give me a very short (1 sentence) piece of advice on what to play or if I should draw.`,
      config: {
        temperature: 0.7,
        // Removed maxOutputTokens to avoid empty responses when the thinking budget is consumed
      }
    });

    // Accessing the .text property directly instead of calling it as a method
    return response.text?.trim() || "Think strategically about your 8s!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI advisor is resting. Use your intuition!";
  }
};
