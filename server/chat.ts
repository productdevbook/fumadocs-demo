import { createUIMessageStream, createUIMessageStreamResponse } from "ai"
import { defineHandler } from "hamur/server"

const answer =
  "The AI chat is off in this demo, as it needs the API keys of the original site. Search the docs instead, or ask on [fumadocs.dev](https://www.fumadocs.dev/docs)."

/** the answer of an assistant that calls no model */
export const chat = defineHandler({
  route: "/api/chat",
  method: "POST",
  raw: true,
  handler: () =>
    createUIMessageStreamResponse({
      stream: createUIMessageStream({
        execute({ writer }) {
          writer.write({ type: "text-start", id: "answer" })
          writer.write({ type: "text-delta", id: "answer", delta: answer })
          writer.write({ type: "text-end", id: "answer" })
        },
      }),
    }),
})
