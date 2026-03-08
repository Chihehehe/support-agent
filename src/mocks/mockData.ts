/**
 * Mock data for the support agent. All integrations are mocked.
 */

export interface DocEntry {
  id: string;
  title: string;
  content: string;
  keywords: string[];
}

export const mockDocs: DocEntry[] = [
  {
    id: "doc-1",
    title: "Getting started",
    content: "To get started, sign in with your email and complete the onboarding wizard. You can skip steps and return later from Settings.",
    keywords: ["getting started", "onboarding", "sign in", "setup"],
  },
  {
    id: "doc-2",
    title: "Billing and plans",
    content: "Plans are billed monthly. You can upgrade or downgrade from the Billing page. Enterprise plans require a sales call.",
    keywords: ["billing", "plans", "upgrade", "downgrade", "enterprise"],
  },
  {
    id: "doc-3",
    title: "API rate limits",
    content: "Free: 100 req/min. Pro: 1000 req/min. Enterprise: custom. Rate limit headers are returned on every response.",
    keywords: ["api", "rate limit", "limits", "quota"],
  },
  {
    id: "doc-4",
    title: "SSO and security",
    content: "SSO is available on Pro and Enterprise. We support SAML 2.0 and OIDC. Enable 2FA in Security settings.",
    keywords: ["sso", "security", "saml", "oidc", "2fa"],
  },
  {
    id: "doc-5",
    title: "Password and account recovery",
    content: "To reset your password, go to Sign in → Forgot password and enter your email. You'll receive a link valid for 1 hour. For account recovery, contact support with your registered email.",
    keywords: ["password", "reset", "forgot", "recovery", "login", "sign in"],
  },
  {
    id: "doc-6",
    title: "Troubleshooting: crashes and errors",
    content: "If the app crashes after login, try clearing cache or using a different browser. Persistent crashes are often device or network related; if it continues, create a support ticket with your app version and steps to reproduce.",
    keywords: ["crash", "crashing", "error", "troubleshooting", "login", "after login"],
  },
  {
    id: "doc-7",
    title: "Billing access and blocks",
    content: "Billing access can be restricted by role (e.g. only billing_admin or admin). If you're blocked from billing and it's urgent, contact support or create a high-priority ticket so we can review your account and permissions.",
    keywords: ["billing", "blocked", "access", "permissions", "urgent"],
  },
];

export interface UserContext {
  userId: string;
  plan: string;
  role: string;
  recentActivity: string[];
}

export const mockUsers: Record<string, UserContext> = {
  "user-1": {
    userId: "user-1",
    plan: "free",
    role: "member",
    recentActivity: ["Viewed dashboard", "Exported report"],
  },
  "user-2": {
    userId: "user-2",
    plan: "enterprise",
    role: "admin",
    recentActivity: ["Changed billing", "Invited 5 users", "Opened support chat"],
  },
  "user-3": {
    userId: "user-3",
    plan: "pro",
    role: "billing_admin",
    recentActivity: ["API key rotated", "Hit rate limit"],
  },
};

let nextTicketId = 1000;

export function generateTicketId(): string {
  return `TKT-${String(nextTicketId++).padStart(6, "0")}`;
}
