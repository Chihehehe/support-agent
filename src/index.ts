// Interactive CLI: ask a question, agent runs (calls tools as needed), print reply.
import readline from "readline";
import { runSupportAgent } from "./agent/agent.js";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question("Ask support agent: ", async (input: string) => {
  const reply = await runSupportAgent(input.trim());
  console.log("\n" + reply);
  rl.close();
});
