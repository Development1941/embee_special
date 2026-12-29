import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { User } from "./auth";
import {
  assess,
  checkFiles,
  extension,
  fileTypes,
  isSituation,
  MAX_CASE_FILES,
  securityOptions,
  type CaseInput,
} from "./case";
import { db, uploadDir } from "./db";
import { demoCaseId, demoMode } from "./demoSession";

export type CaseRow = {
  id: number;
  owner_id: number;
  company: string;
  situation: string;
  amount: number;
  deadline: string;
  revenue: number | null;
  security: string;
  promoter: number;
  orders: string;
  repayment: string;
  score: number;
  status: string;
  review_note: string;
  created_at: string;
  updated_at: string;
};

export type DocRow = {
  id: number;
  case_id: number;
  filename: string;
  stored_name: string;
  mime: string;
  size: number;
  created_at: string;
};

export class InputError extends Error {}

export function text(form: FormData, key: string, label: string, { required = true, max = 200 } = {}) {
  const raw = form.get(key);
  const value = typeof raw === "string" ? raw.trim() : "";
  if (required && !value) throw new InputError(`${label} is required.`);
  if (value.length > max) throw new InputError(`${label} is too long.`);
  return value;
}

export function number(form: FormData, key: string, label: string, required = true) {
  const value = text(form, key, label, { required, max: 20 });
  if (!value) return "";
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || (required && n === 0) || n > 1_000_000)
    throw new InputError(`${label} must be a valid number.`);
  return String(n);
}

export function parseCase(form: FormData, company?: string): CaseInput {
  const situation = text(form, "situation", "Situation");
  if (!isSituation(situation)) throw new InputError("Choose a valid situation.");
  const deadline = text(form, "deadline", "Needed by date", { max: 10 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(Date.parse(deadline)))
    throw new InputError("Enter a valid date.");
  const security = text(form, "security", "Security", { required: false });
  if (security && !Object.hasOwn(securityOptions, security)) throw new InputError("Choose a valid security option.");
  return {
    company: company ?? text(form, "company", "Company name"),
    situation,
    amount: number(form, "amount", "Amount needed"),
    revenue: number(form, "revenue", "Yearly revenue", false),
    deadline,
    security,
    promoter: form.get("promoter") === "on",
    orders: text(form, "orders", "Orders in hand", { required: false, max: 3000 }),
    repayment: text(form, "repayment", "Repayment plan", { required: false, max: 3000 }),
  };
}

const caseValues = (c: CaseInput) => [
  c.company,
  c.situation,
  Number(c.amount),
  c.deadline,
  c.revenue ? Number(c.revenue) : null,
  c.security,
  c.promoter ? 1 : 0,
  c.orders,
  c.repayment,
  assess(c).score,
];

export function insertCase(ownerId: number, c: CaseInput) {
  const r = db()
    .prepare(
      `INSERT INTO cases (id, owner_id, company, situation, amount, deadline, revenue, security, promoter, orders, repayment, score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(demoMode ? demoCaseId() : null, ownerId, ...caseValues(c));
  return Number(r.lastInsertRowid);
}

export function updateCase(row: CaseRow, c: CaseInput) {
  const status = row.status === "needs_info" ? "submitted" : row.status;
  db()
    .prepare(
      `UPDATE cases SET company=?, situation=?, amount=?, deadline=?, revenue=?, security=?, promoter=?,
       orders=?, repayment=?, score=?, status=?, updated_at=datetime('now') WHERE id=?`,
    )
    .run(...caseValues(c), status, row.id);
}

export function toInput(r: CaseRow): CaseInput {
  return {
    company: r.company,
    situation: r.situation,
    amount: String(r.amount),
    revenue: r.revenue == null ? "" : String(r.revenue),
    deadline: r.deadline,
    security: r.security,
    promoter: !!r.promoter,
    orders: r.orders,
    repayment: r.repayment,
  };
}

export const canEdit = (r: CaseRow) => r.status === "submitted" || r.status === "needs_info";

export function listCases(ownerId?: number) {
  const sql = `SELECT c.*, u.organisation AS owner_org, u.role AS owner_role,
    (SELECT COUNT(*) FROM documents d WHERE d.case_id = c.id) AS doc_count
    FROM cases c JOIN users u ON u.id = c.owner_id`;
  const rows =
    ownerId == null
      ? db().prepare(`${sql} ORDER BY c.updated_at DESC, c.id DESC`).all()
      : db().prepare(`${sql} WHERE c.owner_id = ? ORDER BY c.updated_at DESC, c.id DESC`).all(ownerId);
  return rows.map((r) => ({ ...r }) as CaseRow & { owner_org: string; owner_role: string; doc_count: number });
}

export function findCase(id: number, user: User): CaseRow | null {
  const row = db().prepare("SELECT * FROM cases WHERE id = ?").get(id) as CaseRow | undefined;
  if (!row) return null;
  if (user.role !== "admin" && row.owner_id !== user.id) return null;
  return { ...row };
}

export function listDocs(caseId: number) {
  return db()
    .prepare("SELECT * FROM documents WHERE case_id = ? ORDER BY id")
    .all(caseId)
    .map((r) => ({ ...r }) as DocRow);
}

export function findDoc(id: number) {
  const row = db().prepare("SELECT * FROM documents WHERE id = ?").get(id);
  return row ? ({ ...row } as DocRow) : null;
}

export const docPath = (stored: string) => path.join(/*turbopackIgnore: true*/ uploadDir, path.basename(stored));

type Pending = { filename: string; mime: string; ext: string; data: Buffer };

export async function readFiles(form: FormData, existing = 0): Promise<Pending[]> {
  const files = form.getAll("files").filter((f): f is File => typeof f !== "string" && f.name !== "");
  const error = checkFiles(files);
  if (error) throw new InputError(error);
  if (existing + files.length > MAX_CASE_FILES)
    throw new InputError(`A case can hold up to ${MAX_CASE_FILES} documents.`);
  return Promise.all(
    files.map(async (f) => {
      const ext = extension(f.name);
      return {
        filename: path.basename(f.name.replace(/\\/g, "/")).replace(/[\u0000-\u001f]/g, "").slice(-150),
        mime: fileTypes[ext],
        ext,
        data: Buffer.from(await f.arrayBuffer()),
      };
    }),
  );
}

/** Writes files and runs `fn` in one transaction, removing the files if it fails. */
export function withFiles<T>(run: (fn: () => T) => T, files: Pending[], fn: () => { caseId: number; result: T }) {
  const written: string[] = [];
  try {
    return run(() => {
      const { caseId, result } = fn();
      const insert = db().prepare(
        "INSERT INTO documents (case_id, filename, stored_name, mime, size) VALUES (?, ?, ?, ?, ?)",
      );
      for (const f of files) {
        const stored = `${randomUUID()}.${f.ext}`;
        fs.writeFileSync(docPath(stored), f.data);
        written.push(stored);
        insert.run(caseId, f.filename, stored, f.mime, f.data.length);
      }
      return result;
    });
  } catch (e) {
    for (const s of written) fs.rmSync(docPath(s), { force: true });
    throw e;
  }
}

export function deleteDoc(doc: DocRow) {
  db().prepare("DELETE FROM documents WHERE id = ?").run(doc.id);
  fs.rmSync(docPath(doc.stored_name), { force: true });
}
