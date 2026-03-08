import readline from "readline";
import { runSupportAgent } from "./agent/agent.js";

const query = process.argv.slice(2).join(" ").trim();

if (query) {
  // One-shot: npm run run -- "question"
  console.log("Query:", query);
  console.log("---");
  const reply = await runSupportAgent(query);
  console.log(reply);
} else {
  // Interactive: keep asking until user types "exit" or "quit"; pass last turn as context
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let lastUserMessage = "";
  let lastAgentReply = "";

  function ask() {
    rl.question("\nAsk support agent (or 'exit' to quit): ", async (input: string) => {
      const trimmed = input.trim();
      if (!trimmed) return ask();
      if (trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
        rl.close();
        return;
      }
      const context =
        lastUserMessage && lastAgentReply
          ? { userMessage: lastUserMessage, agentReply: lastAgentReply }
          : undefined;
      const reply = await runSupportAgent(trimmed, context);
      lastUserMessage = trimmed;
      lastAgentReply = reply;
      console.log("\n" + reply);
      ask();
    });
  }
  ask();
}
