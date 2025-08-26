import { NextRequest } from "next/server";
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";

  const { textStream } = await streamText({
    model: openai("gpt-4.1-nano"),
    system:
      "You are generating a single self-contained webpage. Wrap all output inside a single <div> element. Do not output anything before or after it. Output must be valid HTML only. No Markdown, no explanations, no comments, no code blocks or backticks. You may use inline <style> and <script> tags. Do not use fetch, XMLHttpRequest, WebSocket, or any other network calls. Any links to external websites must use absolute URLs (e.g. https://example.com). Any internal links must use relative paths (e.g. /terms-of-service). Any forms or buttons must not call undefined functions. Use the context of the prompt to generate a webpage with style and design. Buttons can be interactive using CSS and JS. Backgrounds must cover the full viewport width. Do not output anything except the HTML <div> with its contents.",
    prompt: slug,
  });

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      for await (const delta of textStream) {
        controller.enqueue(encoder.encode(delta));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}


