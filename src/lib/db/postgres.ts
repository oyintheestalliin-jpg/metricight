import crypto from "node:crypto";
import { Pool } from "pg";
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
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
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
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    lastLoginAt: row.last_login_at
      ? new Date(String(row.last_login_at)).toISOString()
      : null,
  };
}

export class PostgresDbAdapter implements DbAdapter {
  private pool: Pool;
  private initialized: Promise<void> | null = null;

  constructor(connectionString: string) {
    this.pool = new Pool({ connectionString });
  }

  private async ensureMigrated(): Promise<void> {
    if (!this.initialized) {
      this.initialized = (async () => {
        await this.pool.query(`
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
            created_at TIMESTAMPTZ NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL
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
            created_at TIMESTAMPTZ NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL,
            last_login_at TIMESTAMPTZ
          );

          CREATE TABLE IF NOT EXISTS audit_events (
            id TEXT PRIMARY KEY,
            actor_email TEXT NOT NULL,
            actor_role TEXT NOT NULL,
            action TEXT NOT NULL,
            target_type TEXT NOT NULL,
            target_id TEXT NOT NULL,
            summary TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL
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
            created_at TIMESTAMPTZ NOT NULL
          );
        `);
      })();
    }
    return this.initialized;
  }

  async createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord> {
    await this.ensureMigrated();
    const id = crypto.randomUUID();
    const referenceCode = `MET-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();

    const res = await this.pool.query(
      `INSERT INTO enquiries (
        id, reference_code, name, email, organisation, role_title,
        data_format, dataset_size, intended_use_case, desired_ai_capabilities,
        message, status, internal_notes, reviewed_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'new','',NULL,$12,$13)
      RETURNING *`,
      [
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
        now,
      ]
    );
    return mapEnquiry(res.rows[0]);
  }

  async listEnquiries(filters?: {
    status?: string;
    query?: string;
  }): Promise<EnquiryRecord[]> {
    await this.ensureMigrated();
    const clauses: string[] = [];
    const params: string[] = [];

    if (filters?.status && filters.status !== "all") {
      params.push(filters.status);
      clauses.push(`status = $${params.length}`);
    }

    if (filters?.query?.trim()) {
      params.push(`%${filters.query.trim().toLowerCase()}%`);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(name) LIKE ${p} OR LOWER(email) LIKE ${p} OR LOWER(COALESCE(organisation, '')) LIKE ${p} OR LOWER(reference_code) LIKE ${p})`
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await this.pool.query(
      `SELECT * FROM enquiries ${where} ORDER BY created_at DESC`,
      params
    );
    return res.rows.map(mapEnquiry);
  }

  async getEnquiryById(id: string): Promise<EnquiryRecord | null> {
    await this.ensureMigrated();
    const res = await this.pool.query("SELECT * FROM enquiries WHERE id = $1", [id]);
    return res.rows[0] ? mapEnquiry(res.rows[0]) : null;
  }

  async updateEnquiry(
    id: string,
    patch: Partial<Pick<EnquiryRecord, "status" | "internalNotes" | "reviewedBy">>
  ): Promise<EnquiryRecord | null> {
    await this.ensureMigrated();
    const existing = await this.getEnquiryById(id);
    if (!existing) return null;
    const now = new Date().toISOString();

    const res = await this.pool.query(
      `UPDATE enquiries
       SET status = $1, internal_notes = $2, reviewed_by = $3, updated_at = $4
       WHERE id = $5 RETURNING *`,
      [
        patch.status ?? existing.status,
        patch.internalNotes ?? existing.internalNotes,
        patch.reviewedBy !== undefined ? patch.reviewedBy : existing.reviewedBy,
        now,
        id,
      ]
    );
    return res.rows[0] ? mapEnquiry(res.rows[0]) : null;
  }

  async getUserById(id: string): Promise<UserRecord | null> {
    await this.ensureMigrated();
    const res = await this.pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    await this.ensureMigrated();
    const res = await this.pool.query(
      "SELECT * FROM users WHERE LOWER(email) = $1",
      [email.trim().toLowerCase()]
    );
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async getUserByInviteTokenHash(tokenHash: string): Promise<UserRecord | null> {
    await this.ensureMigrated();
    const res = await this.pool.query(
      "SELECT * FROM users WHERE invite_token_hash = $1",
      [tokenHash]
    );
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async listUsers(filters?: {
    status?: string;
    query?: string;
  }): Promise<UserRecord[]> {
    await this.ensureMigrated();
    const clauses: string[] = [];
    const params: string[] = [];

    if (filters?.status && filters.status !== "all") {
      params.push(filters.status);
      clauses.push(`status = $${params.length}`);
    }

    if (filters?.query?.trim()) {
      params.push(`%${filters.query.trim().toLowerCase()}%`);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(name) LIKE ${p} OR LOWER(email) LIKE ${p} OR LOWER(COALESCE(organisation, '')) LIKE ${p})`
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await this.pool.query(
      `SELECT * FROM users ${where} ORDER BY created_at DESC`,
      params
    );
    return res.rows.map(mapUser);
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
    await this.ensureMigrated();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const res = await this.pool.query(
      `INSERT INTO users (
        id, email, name, organisation, role, status,
        password_hash, invite_token_hash, invite_expires_at,
        enquiry_id, created_at, updated_at, last_login_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NULL)
      RETURNING *`,
      [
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
        now,
      ]
    );
    return mapUser(res.rows[0]);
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
    await this.ensureMigrated();
    const existing = await this.getUserById(id);
    if (!existing) return null;
    const now = new Date().toISOString();

    const res = await this.pool.query(
      `UPDATE users
       SET name = $1, organisation = $2, role = $3, status = $4,
           password_hash = $5, invite_token_hash = $6, invite_expires_at = $7,
           last_login_at = $8, updated_at = $9
       WHERE id = $10 RETURNING *`,
      [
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
        id,
      ]
    );
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async recordAuditEvent(input: {
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
  }): Promise<AuditEventRecord> {
    await this.ensureMigrated();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await this.pool.query(
      `INSERT INTO audit_events (id, actor_email, actor_role, action, target_type, target_id, summary, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        id,
        input.actorEmail,
        input.actorRole,
        input.action,
        input.targetType,
        input.targetId,
        input.summary,
        createdAt,
      ]
    );
    return { id, ...input, createdAt };
  }

  async listAuditEvents(limit = 100): Promise<AuditEventRecord[]> {
    await this.ensureMigrated();
    const res = await this.pool.query(
      "SELECT * FROM audit_events ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    return res.rows.map((row) => ({
      id: String(row.id),
      actorEmail: String(row.actor_email),
      actorRole: String(row.actor_role),
      action: String(row.action),
      targetType: String(row.target_type),
      targetId: String(row.target_id),
      summary: String(row.summary),
      createdAt: new Date(String(row.created_at)).toISOString(),
    }));
  }

  async recordAiUsage(input: Omit<AiUsageRecord, "id" | "createdAt">): Promise<void> {
    await this.ensureMigrated();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await this.pool.query(
      `INSERT INTO ai_usage (id, user_id, user_email, question_length, columns_sent, rows_sent, provider, model, status, latency_ms, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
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
        createdAt,
      ]
    );
  }

  async listAiUsage(limit = 50): Promise<AiUsageRecord[]> {
    await this.ensureMigrated();
    const res = await this.pool.query(
      "SELECT * FROM ai_usage ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    return res.rows.map((row) => ({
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
      createdAt: new Date(String(row.created_at)).toISOString(),
    }));
  }
}
