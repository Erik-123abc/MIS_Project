import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const MAX_OUTPUT_TOKENS = Number(process.env.MAX_OUTPUT_TOKENS || 1800);
const MAX_BODY_BYTES = 1024 * 1024;

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("Request body is too large.");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/ai") {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  if (!OPENAI_API_KEY) {
    sendJson(res, 500, { error: "OPENAI_API_KEY is not set on the proxy server." });
    return;
  }

  try {
    const body = JSON.parse(await readBody(req));
    const systemPrompt = String(body.systemPrompt || "");
    const userMessage = String(body.userMessage || "");

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        instructions: systemPrompt,
        input: userMessage,
        max_output_tokens: MAX_OUTPUT_TOKENS
      })
    });

    const data = await response.json();
    if (!response.ok) {
      sendJson(res, response.status, { error: data.error?.message || "OpenAI request failed." });
      return;
    }

    const text = data.output_text ||
      data.output?.flatMap(item => item.content || [])
        .map(part => part.text || "")
        .join("")
        .trim() ||
      "Sorry, I could not generate a response. Please try again.";

    sendJson(res, 200, { text });
  } catch (error) {
    sendJson(res, error.statusCode || 500, { error: error.message || "Proxy error" });
  }
});

server.listen(PORT, () => {
  console.log(`YCB OpenAI proxy running at http://localhost:${PORT}`);
  console.log(`Model: ${OPENAI_MODEL}`);
});
