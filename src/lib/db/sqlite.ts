import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  AiUsageRecord,
  AuditEventRecord,
  CreateEnquiryInput,
  DbAdapter,
  EnquiryRecord,
  EnquiryStatus,
  UserRecord,
  UserRole,
  UserStatus,
} from "./types";

function mapEnquiry(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    name: String(row.name),
    email: String(row.email),
    organisation: row.organisation ? String(row.organisation) : null,
    roleTitle: row.role_title ? String(row.role_title) : null,
    dataFormat: String(row.data_format),
    datasetSize: row.dataset_size ? String(row.dataset_size) : null,
    intendedUseCase: String(row.intended_use_case),
    desiredAiCapabilities: String(row.desired_ai_capabilities),
    message: String(row.message),
    status: String(row.status) as EnquiryStatus,
    internalNotes: String(row.internal_notes ?? ""),
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    organisation: row.organisation ? String(row.organisation) : null,
    role: String(row.role) as UserRole,
    status: String(row.status) as UserStatus,
    passwordHash: row.password_hash ? String(row.password_hash) : null,
    inviteTokenHash: row.invite_token_hash ? String(row.invite_token_hash) : null,
    inviteExpiresAt: row.invite_expires_at ? String(row.invite_expires_at) : null,
    enquiryId: row.enquiry_id ? String(row.enquiry_id) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
  };
}

export class SqliteDbAdapter implements DbAdapter {
  private db: DatabaseSync;

  constructor(dbFilePath?: string) {
    // Vercel's serverless filesystem is read-only except for /tmp, and /tmp is
    // ephemeral per instance. SQLite is only used when no DATABASE_URL is set;
    // production deployments should configure Postgres for durable audit data.
    const resolved =
      dbFilePath ??
      (process.env.SQLITE_PATH?.trim() ||
        (process.env.VERCEL
          ? "/tmp/metricight.db"
          : path.join(process.cwd(), ".data", "metricight.db")));
    const dir = path.dirname(resolved);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new DatabaseSync(resolved);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.migrate();
  }

  private migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY,
        reference_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        organisation TEXT,
        role_title TEXT,
        data_format TEXT NOT NULL,
        dataset_size TEXT,
        intended_use_case TEXT NOT NULL,
        desired_ai_capabilities TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        internal_notes TEXT NOT NULL DEFAULT '',
        reviewed_by TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        organisation TEXT,
        role TEXT NOT NULL,
        status TEXT NOT NULL,
        password_hash TEXT,
        invite_token_hash TEXT,
        invite_expires_at TEXT,
        enquiry_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_login_at TEXT
      );

      CREATE TABLE IF NOT EXISTS audit_events (
        id TEXT PRIMARY KEY,
        actor_email TEXT NOT NULL,
        actor_role TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        summary TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ai_usage (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        user_email TEXT NOT NULL,
        question_length INTEGER NOT NULL,
        columns_sent INTEGER NOT NULL,
        rows_sent INTEGER NOT NULL,
        provider TEXT NOT NULL,
        model TEXT NOT NULL,
        status TEXT NOT NULL,
        latency_ms INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  async createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord> {
    const id = crypto.randomUUID();
    const referenceCode = `MET-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO enquiries (
          id, reference_code, name, email, organisation, role_title,
          data_format, dataset_size, intended_use_case, desired_ai_capabilities,
          message, status, internal_notes, reviewed_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', NULL, ?, ?)`
      )
      .run(
        id,
        referenceCode,
        input.name.trim(),
        input.email.trim().toLowerCase(),
        input.organisation?.trim() || null,
        input.roleTitle?.trim() || null,
        input.dataFormat.trim(),
        input.datasetSize?.trim() || null,
        input.intendedUseCase.trim(),
        input.desiredAiCapabilities.trim(),
        input.message.trim(),
        now,
        now
      );

    const row = this.db
      .prepare("SELECT * FROM enquiries WHERE id = ?")
      .get(id) as Record<string, unknown>;
    return mapEnquiry(row);
  }

  async listEnquiries(filters?: {
    status?: string;
    query?: string;
  }): Promise<EnquiryRecord[]> {
    const clauses: string[] = [];
    const params: string[] = [];

    if (filters?.status && filters.status !== "all") {
      clauses.push("status = ?");
      params.push(filters.status);
    }

    if (filters?.query?.trim()) {
      const q = `%${filters.query.trim().toLowerCase()}%`;
      clauses.push(
        "(LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(COALESCE(organisation, '')) LIKE ? OR LOWER(reference_code) LIKE ?)"
      );
      params.push(q, q, q, q);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const rows = this.db
      .prepare(`SELECT * FROM enquiries ${where} ORDER BY created_at DESC`)
      .all(...params) as Record<string, unknown>[];
    return rows.map(mapEnquiry);
  }

  async getEnquiryById(id: string): Promise<EnquiryRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM enquiries WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    return row ? mapEnquiry(row) : null;
  }

  async updateEnquiry(
    id: string,
    patch: Partial<Pick<EnquiryRecord, "status" | "internalNotes" | "reviewedBy">>
  ): Promise<EnquiryRecord | null> {
    const existing = await this.getEnquiryById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE enquiries
         SET status = ?, internal_notes = ?, reviewed_by = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        patch.status ?? existing.status,
        patch.internalNotes ?? existing.internalNotes,
        patch.reviewedBy !== undefined ? patch.reviewedBy : existing.reviewedBy,
        now,
        id
      );

    return this.getEnquiryById(id);
  }

  async getUserById(id: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    return row ? mapUser(row) : null;
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE LOWER(email) = ?")
      .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
    return row ? mapUser(row) : null;
  }

  async getUserByInviteTokenHash(tokenHash: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE invite_token_hash = ?")
      .get(tokenHash) as Record<string, unknown> | undefined;
    return row ? mapUser(row) : null;
  }

  async listUsers(filters?: {
    status?: string;
    query?: string;
  }): Promise<UserRecord[]> {
    const clauses: string[] = [];
    const params: string[] = [];

    if (filters?.status && filters.status !== "all") {
      clauses.push("status = ?");
      params.push(filters.status);
    }

    if (filters?.query?.trim()) {
      const q = `%${filters.query.trim().toLowerCase()}%`;
      clauses.push(
        "(LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(COALESCE(organisation, '')) LIKE ?)"
      );
      params.push(q, q, q);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const rows = this.db
      .prepare(`SELECT * FROM users ${where} ORDER BY created_at DESC`)
      .all(...params) as Record<string, unknown>[];
    return rows.map(mapUser);
  }

  async createUser(input: {
    email: string;
    name: string;
    organisation?: string | null;
    role: UserRole;
    status: UserStatus;
    passwordHash?: string | null;
    inviteTokenHash?: string | null;
    inviteExpiresAt?: string | null;
    enquiryId?: string | null;
  }): Promise<UserRecord> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO users (
          id, email, name, organisation, role, status,
          password_hash, invite_token_hash, invite_expires_at,
          enquiry_id, created_at, updated_at, last_login_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`
      )
      .run(
        id,
        input.email.trim().toLowerCase(),
        input.name.trim(),
        input.organisation?.trim() || null,
        input.role,
        input.status,
        input.passwordHash ?? null,
        input.inviteTokenHash ?? null,
        input.inviteExpiresAt ?? null,
        input.enquiryId ?? null,
        now,
        now
      );

    const created = await this.getUserById(id);
    if (!created) throw new Error("Failed to load created user.");
    return created;
  }

  async updateUser(
    id: string,
    patch: Partial<{
      name: string;
      organisation: string | null;
      role: UserRole;
      status: UserStatus;
      passwordHash: string | null;
      inviteTokenHash: string | null;
      inviteExpiresAt: string | null;
      lastLoginAt: string | null;
    }>
  ): Promise<UserRecord | null> {
    const existing = await this.getUserById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE users
         SET name = ?, organisation = ?, role = ?, status = ?,
             password_hash = ?, invite_token_hash = ?, invite_expires_at = ?,
             last_login_at = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        patch.name ?? existing.name,
        patch.organisation !== undefined ? patch.organisation : existing.organisation,
        patch.role ?? existing.role,
        patch.status ?? existing.status,
        patch.passwordHash !== undefined ? patch.passwordHash : existing.passwordHash,
        patch.inviteTokenHash !== undefined
          ? patch.inviteTokenHash
          : existing.inviteTokenHash,
        patch.inviteExpiresAt !== undefined
          ? patch.inviteExpiresAt
          : existing.inviteExpiresAt,
        patch.lastLoginAt !== undefined ? patch.lastLoginAt : existing.lastLoginAt,
        now,
        id
      );

    return this.getUserById(id);
  }

  async recordAuditEvent(input: {
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
  }): Promise<AuditEventRecord> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO audit_events (id, actor_email, actor_role, action, target_type, target_id, summary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.actorEmail,
        input.actorRole,
        input.action,
        input.targetType,
        input.targetId,
        input.summary,
        createdAt
      );

    return {
      id,
      ...input,
      createdAt,
    };
  }

  async listAuditEvents(limit = 100): Promise<AuditEventRecord[]> {
    const rows = this.db
      .prepare("SELECT * FROM audit_events ORDER BY created_at DESC LIMIT ?")
      .all(limit) as Record<string, unknown>[];

    return rows.map((row) => ({
      id: String(row.id),
      actorEmail: String(row.actor_email),
      actorRole: String(row.actor_role),
      action: String(row.action),
      targetType: String(row.target_type),
      targetId: String(row.target_id),
      summary: String(row.summary),
      createdAt: String(row.created_at),
    }));
  }

  async recordAiUsage(input: Omit<AiUsageRecord, "id" | "createdAt">): Promise<void> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO ai_usage (id, user_id, user_email, question_length, columns_sent, rows_sent, provider, model, status, latency_ms, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.userId,
        input.userEmail,
        input.questionLength,
        input.columnsSent,
        input.rowsSent,
        input.provider,
        input.model,
        input.status,
        input.latencyMs,
        createdAt
      );
  }

  async listAiUsage(limit = 50): Promise<AiUsageRecord[]> {
    const rows = this.db
      .prepare("SELECT * FROM ai_usage ORDER BY created_at DESC LIMIT ?")
      .all(limit) as Record<string, unknown>[];

    return rows.map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      userEmail: String(row.user_email),
      questionLength: Number(row.question_length),
      columnsSent: Number(row.columns_sent),
      rowsSent: Number(row.rows_sent),
      provider: String(row.provider),
      model: String(row.model),
      status: String(row.status) as AiUsageRecord["status"],
      latencyMs: Number(row.latency_ms),
      createdAt: String(row.created_at),
    }));
  }
}
