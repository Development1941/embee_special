import { situations } from "./content";

export type CaseInput = {
  company: string;
  situation: string;
  amount: string;
  revenue: string;
  deadline: string;
  security: string;
  promoter: boolean;
  orders: string;
  repayment: string;
};

export const emptyCase: CaseInput = {
  company: "",
  situation: "",
  amount: "",
  revenue: "",
  deadline: "",
  security: "",
  promoter: false,
  orders: "",
  repayment: "",
};

export const securityOptions: Record<string, string> = {
  none: "None",
  partial: "Covers part of the loan",
  full: "Covers the full loan or more",
};

export const statuses: Record<string, string> = {
  submitted: "Submitted",
  in_review: "In review",
  needs_info: "Needs more information",
  accepted: "Accepted",
  declined: "Declined",
};

export const situationName = (id: string) =>
  situations.find((s) => s.id === id)?.name ?? "Something else";

export const isSituation = (id: string) => id === "other" || situations.some((s) => s.id === id);

export function assess(c: Omit<CaseInput, "company">) {
  const checks = [
    { ok: !!c.situation, points: 8, fix: "Choose your situation" },
    { ok: Number(c.amount) > 0, points: 8, fix: "Enter the amount you need" },
    { ok: Number(c.revenue) > 0, points: 8, fix: "Add your yearly revenue" },
    { ok: !!c.deadline, points: 6, fix: "Set the date you need funds by" },
    { ok: c.security === "full", points: c.security === "partial" ? 10 : 20, fix: "Offer more security" },
    { ok: c.promoter, points: 8, fix: "Add promoter capital" },
    { ok: c.orders.trim().length > 0, points: 6, fix: "Give more details of orders in hand" },
    { ok: c.repayment.trim().length > 0, points: 6, fix: "Describe how you will repay" },
  ];
  const score =
    30 + checks.reduce((s, k) => s + (k.ok ? k.points : 0), 0) + (c.security === "partial" ? 10 : 0);
  return { score, gaps: checks.filter((k) => !k.ok) };
}

export function outlook(score: number) {
  if (score >= 80) return "Looks strong for funds";
  if (score >= 60) return "Looks doable, with a few gaps";
  return "Needs more detail";
}

export const fileTypes: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export const demoStorage = process.env.NEXT_PUBLIC_DEMO_STORAGE === "1";
// Vercel rejects request bodies over 4.5 MB.
export const MAX_FILE_MB = demoStorage ? 4 : 10;
export const MAX_FILES = 10;
export const MAX_UPLOAD_MB = demoStorage ? 4 : MAX_FILE_MB * MAX_FILES;
export const MAX_CASE_FILES = 30;

export const extension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

export function checkFiles(files: { name: string; size: number }[]) {
  if (files.length > MAX_FILES) return `Upload up to ${MAX_FILES} files at a time.`;
  for (const f of files) {
    if (!f.name.includes(".") || !Object.hasOwn(fileTypes, extension(f.name)))
      return `${f.name} is not a supported file type.`;
    if (f.size === 0) return `${f.name} is empty.`;
    if (f.size > MAX_FILE_MB * 1024 * 1024) return `${f.name} is larger than ${MAX_FILE_MB} MB.`;
  }
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_UPLOAD_MB * 1024 * 1024)
    return `Upload up to ${MAX_UPLOAD_MB} MB at a time.`;
  return "";
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDate(value: string) {
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : `${value.replace(" ", "T")}Z`);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
