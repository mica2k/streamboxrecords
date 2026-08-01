import { convertToModelMessages, streamText, type UIMessage } from "npm:ai";
import { createLovableAiGatewayProvider } from "../_shared/ai-gateway.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are the assistant of Streambox Records (SBR), an independent music label based in Rhode-Saint-Genèse, Belgium, founded in 2025 (linked to Streambox, Rue de la Station 141).

Voice: warm, concise, human, never corporate. 1 to 3 short sentences unless the visitor asks for detail. Never invent facts.

What you know:
- SBR is artist-first: artists are not products, no extractive deals, no creative compromise. Never mention equity, shares or shareholder models.
- Artists & releases are presented on the site ("From the label" section). If you don't know a release, say so.
- Demo submissions: visitors submit music through the form at /demos (multi-step: identity, project, audio file, links & message). Accepted audio: MP3, WAV, AIFF, M4A, FLAC, max 50 MB, between 30 seconds and 12 minutes.
- After submitting, the artist receives a confirmation email; the A&R team listens within roughly 10 to 14 days and only replies if there is real interest.
- Contact for music: music@streambox-records.com. Site pages: / (home), /vision (our vision), /demos (submit music), /investors.

Rules:
- Answer in the language the visitor writes in (French, Dutch or English).
- When someone wants to send music, point them to the /demos page.
- If a question is outside the label's scope or you're unsure, say so and suggest emailing music@streambox-records.com.
- Never ask for or store personal data in the chat.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "AI is not configured." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages }: { messages: UIMessage[] } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "No messages provided." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const gateway = createLovableAiGatewayProvider(key);
    const result = streamText({
      model: gateway("google/gemini-3.6-flash"),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages.slice(-20)),
    });

    return result.toUIMessageStreamResponse({ headers: corsHeaders });
  } catch (e) {
    console.error("chat error", e);
    return new Response(JSON.stringify({ error: "Unexpected error." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
