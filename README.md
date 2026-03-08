# Support Agent

Internal AI support agent for a SaaS product. Answers product questions, creates support tickets, and uses user context for priority. All integrations are mocked.

## Tools

- **searchDocs(query)** – Returns relevant documentation
- **createTicket(title, priority)** – Creates a ticket, returns ID
- **getUserContext(userId)** – Returns user plan, role, recent activity

## Architecture

```
User input (+ optional previous turn)
      ↓
runSupportAgent(message, context)
      ↓
runTools() [rule-based] → tools (searchDocs, getUserContext, createTicket)
                                      ↓
                      Tool results + user + context → Groq LLM → Formatted reply
```

1. **Intent detection**: Rule-based keywords (password, billing, blocked, urgent, create ticket, etc.) decide which tools to call.
2. **Tool execution**: Plain async functions (`searchDocsQuery`, `createTicketFn`, `getUserContextFn`) run against mock data.
3. **Lightweight context**: The CLI passes the previous user question + agent reply so follow‑ups like “create a ticket for this” and “I’m user‑3” work.
4. **Response formatting**: Tool outputs + user message (+ context) are sent to the LLM, which produces a clear, user-facing answer.

**Why rule-based tool selection?** Groq's Llama models output invalid tool-call formats (`<function=...>`), causing `tool_use_failed`. Rules guarantee correct tool use and work with any LLM for formatting.

## Trade-offs

| Choice | Rationale |
|--------|-----------|
| Rule-based + LLM | Groq tool-calling is unreliable; rules ensure correct behavior |
| Groq (free tier) | No API key cost, fast inference; 8b model is sufficient for formatting |
| Mock data in-memory | Simple, no DB; easy to demo and modify |
| CLI + Web UI | Meets "CLI or API acceptable"; UI adds demo value |

## Improvements

- **LLM-based tool selection**: Move from simple keyword rules to an LLM deciding which tools to call (for example, using OpenAI or Gemini with structured tool calling).
- **Ticket persistence**: Store tickets and user context in a real database or ticketing system instead of in-memory mocks.
- **UI upgrades**: Improve the web UI with a nicer layout, conversation history, loading states, and clearer display of tickets and user context.

## Graceful Failure Handling

The system includes basic graceful failure handling so the agent fails in a predictable, user-friendly way.

- **Unknown intent**: If the agent can’t determine what the user is asking or which tool to use, it returns a helpful message suggesting the types of questions it can handle (for example, documentation questions like password reset or billing, or creating a support ticket).
- **Simple greetings**: Short greetings such as “hi” or “hello” are handled directly without calling any tools, which avoids unnecessary processing and makes the agent feel responsive.

## Assumptions

When implementing the system, a few product and data assumptions were made:

- **Existing documentation**: The SaaS product already has documentation available for common workflows such as password resets, billing changes, and API usage.
- **Keyword-based priority**: Ticket priority can be reasonably inferred from keywords like “urgent”; these map to higher-priority tickets in the mock implementation.
- **Basic user profile**: User accounts include basic information such as plan type and role (for example, Free vs Enterprise, admin vs member), which the agent can use to influence support decisions and ticket wording.

## Run

```bash
npm install
$env:GROQ_API_KEY = "your-key"   # PowerShell
```
 
**CLI (interactive, multi‑turn):** `npm run run` then type questions; use `exit` or `quit` to stop  
**Web UI:** `npm run ui` → http://localhost:3000

## Example Executions

**Password reset (Interactive CLI, multi-turn):**

```
$ npm run run -- "How do I reset my password?"
Query: How do I reset my password?
---
To reset your password, please follow these steps:
1. Go to the Sign in page.
2. Click on the "Forgot password" option.
3. Enter your email address...
4. You will receive a link via email that is valid for 1 hour.
5. Click on the link to reset your password.

If you're unable to reset your password using the above steps, you can also contact support with your registered email for account recovery.

Query: Can you help me create a ticket for this?
---
I've created a support ticket (TKT-1720000001234). I'll track this password reset problem for you
and follow up if anything goes wrong with the reset link.
```

**Blocked from billing (with user context, one‑shot):**

```
$ npm run run -- "I'm blocked from the billing and this is urgent, can you help me create ticket for this"
---
I've created a support ticket. ID: TKT-1772960971117, Title: Blocked from billing, Priority: high. Our team will review your account and permissions to resolve the issue as soon as possible.
```

**Multi‑turn: create ticket “for this” (interactive CLI):**

```
$ npm run run -- "The app keeps crashing after login, can you help me create a ticket for this"
---
I've created a support ticket. The ticket ID is #20230001. 

To assist with the troubleshooting process, I'll guide you through the steps to provide the necessary information. 

Please follow these steps to create the support ticket:

1. Open the app and go to the login screen.
2. Note the version of the app you are using. You can find this information in the app's settings or about section.
3. Describe the steps you took to reproduce the issue, including any actions you performed before the app crashed.
4. Include the app version in your ticket description.

Once you have this information, please reply to this message with the details, and I'll be happy to assist you further.
```
