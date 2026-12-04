import { openaiCompatibleText } from "@tanstack/ai-openai/compatible";

export const gatewayModel = (supabase, model = "automatic") => {
  const { baseURL, token, headers } = supabase.asServiceRole.aiGateway.connection();
  return openaiCompatibleText(model, { name: "supabase", baseURL, apiKey: token, defaultHeaders: headers });
};
