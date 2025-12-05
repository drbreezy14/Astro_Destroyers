import OpenAI from "openai";
const apiKey = process.env.OPENAI_API_KEY;
export const openaiClient = apiKey ? new OpenAI({ apiKey }) : null;
export function getModel() {
    return process.env.OPENAI_MODEL || "gpt-4o-mini";
}
//# sourceMappingURL=openaiClient.js.map