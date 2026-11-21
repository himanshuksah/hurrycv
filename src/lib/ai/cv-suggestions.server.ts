import { createOpenAI } from "@ai-sdk/openai";
import { Output, streamText } from "ai";
import { z } from "zod";
import type { CVDocument, SuggestionSet } from "@/lib/cv-data";
import { createLovableAiGatewayRunIdFetch } from "./run-id.server";

const suggestionSchema = z.object({
  overview: z.string().max(1200),
  suggestions: z.array(z.object({
    id: z.string().max(80),
    section: z.string().max(80),
    title: z.string().max(160),
    suggestion: z.string().max(1200),
    replacement: z.string().max(1600),
    status: z.enum(["new"]),
  }).strict()).min(3).max(6),
}).strict();

export async function createTailoredSuggestions(document: CVDocument, jobDescription: string): Promise<SuggestionSet> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI suggestions are not configured yet.");
  const runIdFetch = createLovableAiGatewayRunIdFetch();
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    instructions: "You are a careful CV editor. Give optional, honest improvements that use only facts supplied by the job seeker. Never invent achievements, employers, qualifications, dates, tools, or metrics. Focus on relevance, clarity, keywords, and measurable phrasing. The user can edit every suggestion. Return only suggestions useful for the supplied target role.",
    prompt: `Create a JSON set of CV improvement suggestions for this target job description:\n${jobDescription}\n\nCV content:\n${JSON.stringify(document)}`,
    output: Output.object({ schema: suggestionSchema }),
    providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] } },
  });
  const output = await result.output;
  if (!output) throw new Error("Lovable AI did not return any suggestions. Please try again.");
  return { overview: output.overview, suggestions: output.suggestions.map((suggestion) => ({ ...suggestion, status: "new" })) };
}