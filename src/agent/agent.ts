import { ChatGroq } from "@langchain/groq";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { searchDocsQuery } from "../tools/searchDocs.js";
import { createTicketFn } from "../tools/createTicket.js";
import { getUserContextFn } from "../tools/getUserContext.js";

// Groq has tool_use_failed with Llama, so we use rule-based tool selection + LLM for formatting.
const llm = new ChatGroq({ model: "llama-3.1-8b-instant", temperature: 0 });

export type ConversationContext = { userMessage: string; agentReply: string } | undefined;

// Resolve "this"/"that" using previous turn so we know what to search or ticket
function resolveWithContext(message: string, context: ConversationContext): string {
  if (!context) return message;
  const lower = message.toLowerCase();
  const hasReference = /\b(this|that|it)\b/.test(lower) || lower.includes("for this") || lower.includes("for that");
  if (!hasReference) return message;
  return `${message}\n\n[Previous question: ${context.userMessage}]`;
}

// Decide which tools to call and run them; return tool results for the LLM
async function runTools(userMessage: string, context: ConversationContext): Promise<string> {
  const resolved = resolveWithContext(userMessage, context);
  const lower = resolved.toLowerCase();
  const parts: string[] = [];

  // How-to question → search docs (use context so "this" gets previous topic)
  if (
    lower.includes("password") ||
    lower.includes("reset") ||
    lower.includes("billing") ||
    lower.includes("api") ||
    lower.includes("subscription") ||
    lower.includes("crash") 
  ) {
    const query = lower.includes("password") ? "password reset" : lower.includes("billing") ? "billing" : lower.includes("api") ? "api rate limits" : resolved.slice(0, 80);
    const docs = await searchDocsQuery(query);
    parts.push(`DOCUMENTATION:\n${docs}`);
  }

  // Ticket request: "create ticket", blocked/urgent
  const wantsTicket =
    lower.includes("create ticket") ||
    lower.includes("support ticket") ||
    lower.includes("urgent");

  if (wantsTicket) {
    const userIdMatch = resolved.match(/user-[\d]+/i);
    if (userIdMatch) {
      const ctx = await getUserContextFn(userIdMatch[0]);
      parts.push(`USER CONTEXT:\n${ctx}`);
    }
    const priority = lower.includes("urgent") || lower.includes("blocked") ? "high" : "medium";
    let title = "Support request";
    if (lower.includes("crash")) title = "App crashes after login";
    else if (lower.includes("blocked")) title = "Blocked from billing";
    else if (context?.userMessage) title = context.userMessage.slice(0, 60).replace(/\n/g, " ") || title;
    const ticket = await createTicketFn(title, priority);
    parts.push(`TICKET:\n${ticket}`);
  }

  return parts.length > 0 ? parts.join("\n\n") : "";
}

/** Send user message, run tools by rules, ask LLM to format a clear reply. */
export async function runSupportAgent(
  userMessage: string,
  conversationContext?: ConversationContext
): Promise<string> {
  const lower = userMessage.toLowerCase().trim();

  // Greeting → short reply, no tools
  if (lower === "hi" || lower === "hello" || lower === "hey") {
    return "Hello! How can I help you with our product today?";
  }

  const toolResults = await runTools(userMessage, conversationContext);
  if (!toolResults) {
    return "I'm not sure how to help with that. Try asking about password reset, billing or creating a support ticket.";
  }

  const sys = `You are a support agent. Rules:
- Use the documentation below. Include all steps; do not skip or truncate. Quote or paraphrase the full procedure.
- If a TICKET appears, say "I've created a support ticket" and give the ticket ID. Do not say the user "already opened" it. No need to ask for confirmation.
- Answer only what the user asked. Be clear and professional.`;

  const contextBlock =
    conversationContext ?
      `\n[Previous question from user: "${conversationContext.userMessage}"]\n[Your previous reply: ${conversationContext.agentReply.slice(0, 200)}...]\n\n`
    : "";
  const msg = `${contextBlock}User asked: ${userMessage}\n\n${toolResults}`;
  const res = await llm.invoke([new SystemMessage(sys), new HumanMessage(msg)]);
  const c = res.content;
  return typeof c === "string" ? c : String(c);
}
