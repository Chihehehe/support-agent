import { tool } from "langchain";
import { z } from "zod";
import { mockUsers } from "../mocks/mockData.js";

/**
 * Mock: returns user plan, role, and recent activity.
 * Use when you need to tailor urgency/priority (e.g. before creating a ticket) or to personalize the response.
 */
/** Plain function for rule-based agent. */
export async function getUserContextFn(userId: string): Promise<string> {
  const user = mockUsers[userId];
  if (!user) return `User ${userId} not found`;
  return [`Plan: ${user.plan}`, `Role: ${user.role}`, `Recent activity: ${user.recentActivity.join("; ")}`].join("\n");
}

export const getUserContext = tool(
  async ({ userId }) => getUserContextFn(userId),
  {
    name: "get_user_context",
    description: "Get user plan, role, and recent activity by user ID",
    schema: z.object({
      userId: z.string().describe("The user ID to look up"),
    }),
  }
);
