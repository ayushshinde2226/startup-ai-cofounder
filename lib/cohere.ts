import { CohereClientV2, Cohere } from "cohere-ai";

export const COHERE_CHAT_MODERN = "command-a-03-2025";

export const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY,
});

export function extractChatText(response: Cohere.V2ChatResponse): string {
  const content = response.message.content ?? [];
  return content
    .filter((item) => item.type === "text")
    .map((item) => item.text)
    .join("");
}
