/**
 * Run the support agent with a single query from the command line.
 * Usage: npm run run -- "Your question or issue here"
 * Requires OPENAI_API_KEY.
 *
 * Example queries:
 *   "How do I reset my password?"
 *   "The app keeps crashing after login."
 *   "I'm blocked from billing and this is urgent."
 *   "Create a support ticket for this issue."
 */
import { runSupportAgent } from "./agent/agent.js";

const query = process.argv.slice(2).join(" ").trim() || "How do I reset my password?";
console.log("Query:", query);
console.log("---");
console.log("Thinking...");

async function runWithRetry() {
  try {
    return await runSupportAgent(query);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const cause = err instanceof Error && "cause" in err ? String((err as { cause?: unknown }).cause) : "";
    if (msg.includes("429") || msg.includes("Too Many Requests")) {
      console.log("Rate limited — waiting 8s then retrying once...");
      await new Promise((r) => setTimeout(r, 8000));
      return await runSupportAgent(query);
    }
    if (msg.includes("fetch failed") || cause.includes("ECONNREFUSED") || cause.includes("11434")) {
      console.error("\nOllama is not running. Start it first:");
      console.error("  1. Open the Ollama app, or");
      console.error("  2. Run in a terminal: ollama serve");
      console.error("Then run: ollama pull llama3.2\n");
    }
    throw err;
  }
}

const response = await runWithRetry();
console.log(response);
