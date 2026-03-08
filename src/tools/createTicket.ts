import { tool } from "langchain";
import { z } from "zod";
import { generateTicketId } from "../mocks/mockData.js";

const prioritySchema = z.enum(["low", "medium", "high"]);

// Mock: creates a support ticket and returns a ticket ID.
export type Priority = "low" | "medium" | "high";

/** Plain function for rule-based agent. */
export async function createTicketFn(title: string, priority: Priority): Promise<string> {
  const ticketId = generateTicketId();
  return `Ticket created. ID: ${ticketId}, Title: ${title}, Priority: ${priority}`;
}

export const createTicket = tool(
  async ({ title, priority }) => createTicketFn(title, priority),
  {
    name: "create_ticket",
    description: "Create a support ticket with a title and priority (low, medium, high)",
    schema: z.object({
      title: z.string().describe("Short title for the support ticket"),
      priority: prioritySchema.describe("low, medium, or high"),
    }),
  }
);
