export type EnquiryStatus =
  | "new"
  | "reviewing"
  | "more_info"
  | "approved"
  | "declined";

export type UserRole = "ai_user" | "admin";
export type UserStatus = "invited" | "active" | "suspended" | "revoked";

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  organisation: string | null;
  roleTitle: string | null;
  dataFormat: string;
  datasetSize: string | null;
  intendedUseCase: string;
  desiredAiCapabilities: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  organisation: string | null;
  role: UserRole;
  status: UserStatus;
  passwordHash: string | null;
  inviteTokenHash: string | null;
  inviteExpiresAt: string | null;
  enquiryId: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface PublicUserSummary {
  id: string;
  email: string;
  name: string;
  organisation: string | null;
  role: UserRole;
  status: UserStatus;
  enquiryId: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  inviteExpiresAt: string | null;
}

export interface AuditEventRecord {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface AiUsageRecord {
  id: string;
  userId: string;
  userEmail: string;
  questionLength: number;
  columnsSent: number;
  rowsSent: number;
  provider: string;
  model: string;
  status: "success" | "error" | "rate_limited";
  latencyMs: number;
  createdAt: string;
}

export interface CreateEnquiryInput {
  name: string;
  email: string;
  organisation?: string;
  roleTitle?: string;
  dataFormat: string;
  datasetSize?: string;
  intendedUseCase: string;
  desiredAiCapabilities: string;
  message: string;
}

export interface DbAdapter {
  createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord>;
  listEnquiries(filters?: { status?: string; query?: string }): Promise<EnquiryRecord[]>;
  getEnquiryById(id: string): Promise<EnquiryRecord | null>;
  updateEnquiry(
    id: string,
    patch: Partial<Pick<EnquiryRecord, "status" | "internalNotes" | "reviewedBy">>
  ): Promise<EnquiryRecord | null>;

  getUserById(id: string): Promise<UserRecord | null>;
  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserByInviteTokenHash(tokenHash: string): Promise<UserRecord | null>;
  listUsers(filters?: { status?: string; query?: string }): Promise<UserRecord[]>;
  createUser(input: {
    email: string;
    name: string;
    organisation?: string | null;
    role: UserRole;
    status: UserStatus;
    passwordHash?: string | null;
    inviteTokenHash?: string | null;
    inviteExpiresAt?: string | null;
    enquiryId?: string | null;
  }): Promise<UserRecord>;
  updateUser(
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
  ): Promise<UserRecord | null>;

  recordAuditEvent(input: {
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
  }): Promise<AuditEventRecord>;
  listAuditEvents(limit?: number): Promise<AuditEventRecord[]>;

  recordAiUsage(input: Omit<AiUsageRecord, "id" | "createdAt">): Promise<void>;
  listAiUsage(limit?: number): Promise<AiUsageRecord[]>;
}
