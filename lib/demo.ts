export const DEMO_PASSWORD = "demo1234";

export const demoAccounts = [
  { role: "admin", label: "Admin", email: "admin@embee.demo", organisation: "Embee", name: "Embee admin" },
  { role: "company", label: "Company", email: "company@embee.demo", organisation: "Demo Industries", name: "Asha Mehta" },
  { role: "firm", label: "Advisor", email: "advisor@embee.demo", organisation: "Demo Advisors", name: "Ravi Kapoor" },
  { role: "fund", label: "Fund", email: "fund@embee.demo", organisation: "Demo Capital", name: "Neha Rao" },
] as const;
