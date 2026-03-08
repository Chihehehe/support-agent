import { tool } from "langchain";
import { mockDocs } from "../mocks/mockData.js";

/**
 * Mock: returns relevant documentation based on the query.
 * Use when the user asks product/how-to questions that might be answered by docs.
 */

/** Plain function for rule-based agent (avoids Groq tool_use_failed). */
export async function searchDocsQuery(query: string): Promise<string> {
  const q = query.toLowerCase();
  const relevant = mockDocs.filter(
    (doc) =>
      doc.keywords.some((k) => q.includes(k)) ||
      doc.title.toLowerCase().includes(q) ||
      doc.content.toLowerCase().includes(q)
  );
  if (relevant.length === 0) {
    return "No matching documentation found for that query.";
  }
  return relevant
    .map((d) => `[${d.title}]\n${d.content}`)
    .join("\n\n---\n\n");
}

export const searchDocs = tool(
  async ({ query }) => searchDocsQuery(query),
  {
    name: "search_docs",
    description: "Search product documentation by keyword or topic",
    schema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  }
);