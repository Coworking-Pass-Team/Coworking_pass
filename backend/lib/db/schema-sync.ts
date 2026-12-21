import { prisma } from "@/lib/prisma";
import { provisionSuperAdmin } from "@/lib/auth/super-admin";
import { replaceRetiredStockPhotos } from "@/lib/db/stock-photos";
import { errorMessage } from "@/lib/errors";

let isSchemaEnsured = false;
let inFlightSync: Promise<{ success: boolean; message: string; details?: unknown }> | null = null;

/**
 * Single fast catalog check for the most recent schema additions.
 * Avoids running ~50 sequential ALTER/CREATE DDL round-trips on every serverless cold start
 * when the database schema is already up to date.
 */
async function isSchemaUpToDate(): Promise<boolean> {
  try {
    const rows = await prisma.$queryRawUnsafe<Array<{ count: number }>>(`
      SELECT COUNT(*)::int AS count
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND (
          (table_name = 'WalletTransaction' AND column_name = 'companyAmount')
          OR (table_name = 'Wallet' AND column_name = 'companyCreditCompanyId')
          OR (table_name = 'User' AND column_name IN ('sessionsRevokedAt', 'locale', 'companySpendLimit'))
          OR (table_name = 'LoginAttempt' AND column_name = 'windowStart')
          OR (table_name = 'RevokedToken' AND column_name = 'tokenHash')
          OR (table_name = 'CompanyJoinRequest' AND column_name = 'decidedAt')
          OR (table_name = 'OtpCode' AND column_name = 'attempts')
          OR (table_name = 'DirectBooking' AND column_name = 'rescheduledFrom')
          OR (table_name = 'HourlyBooking' AND column_name = 'rescheduledFrom')
        );
    `);
    return Number(rows?.[0]?.count ?? 0) >= 11;
  } catch {
    return false;
  }
}

/**
 * Idempotent database schema self-healing and admin account synchronization.
 * Guarantees that any missing columns on Neon PostgreSQL are added seamlessly
 * and the Super Admin account is provisioned from environment variables (see lib/auth/super-admin.ts).
 */
export async function ensureDatabaseSchema(force = false): Promise<{ success: boolean; message: string; details?: unknown }> {
  if (isSchemaEnsured && !force) {
    return { success: true, message: "Database schema already synchronized." };
  }

  if (inFlightSync && !force) {
    return inFlightSync;
  }

  const run = runEnsureDatabaseSchema(force);
  if (!force) {
    inFlightSync = run.finally(() => {
      inFlightSync = null;
    });
    return inFlightSync;
  }
  return run;
}

async function runEnsureDatabaseSchema(force: boolean): Promise<{ success: boolean; message: string; details?: unknown }> {
  const executedStatements: string[] = [];

  try {
    if (!force && (await isSchemaUpToDate())) {
      executedStatements.push(...(await provisionSuperAdmin()));
      executedStatements.push(...(await replaceRetiredStockPhotos()));
      isSchemaEnsured = true;
      return {
        success: true,
        message: "Database schema verified up to date.",
        details: executedStatements,
      };
    }
    // 1. Ensure Partner table has status and createdAt
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'ApprovalStatus'
        ) THEN
          CREATE TYPE "ApprovalStatus" AS ENUM ('APPROVED', 'PENDING_APPROVAL', 'REJECTED');
        END IF;
      END $$;
    `).catch((err) => console.warn("[Schema Sync] ApprovalStatus type check warning:", err));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Partner" ADD COLUMN IF NOT EXISTS "status" "ApprovalStatus" NOT NULL DEFAULT \'APPROVED\';'
    ).then(() => executedStatements.push('Partner.status'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Partner" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;'
    ).then(() => executedStatements.push('Partner.createdAt'));

    // 2. Ensure User table has isBanned
    await prisma.$executeRawUnsafe(
      'ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isBanned" BOOLEAN NOT NULL DEFAULT false;'
    ).then(() => executedStatements.push('User.isBanned'));

    // 3. Ensure Company table has balance
    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "balance" DOUBLE PRECISION NOT NULL DEFAULT 0;'
    ).then(() => executedStatements.push('Company.balance'));

    // 4. Ensure DirectBooking, HourlyBooking, and Payment columns
    await prisma.$executeRawUnsafe(
      'ALTER TABLE "DirectBooking" ADD COLUMN IF NOT EXISTS "durationDetails" TEXT;'
    ).then(() => executedStatements.push('DirectBooking.durationDetails'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "workspaceId" TEXT;'
    ).then(() => executedStatements.push('HourlyBooking.workspaceId'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "durationDetails" TEXT;'
    ).then(() => executedStatements.push('HourlyBooking.durationDetails'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "workspaceId" TEXT;'
    ).then(() => executedStatements.push('Payment.workspaceId'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;'
    ).then(() => executedStatements.push('Payment.createdAt'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "DirectBooking" ADD COLUMN IF NOT EXISTS "seats" INTEGER NOT NULL DEFAULT 1;'
    ).then(() => executedStatements.push('DirectBooking.seats'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "seats" INTEGER NOT NULL DEFAULT 1;'
    ).then(() => executedStatements.push('HourlyBooking.seats'));

    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "openingTime" TEXT NOT NULL DEFAULT '08:00';`
    ).then(() => executedStatements.push('Workspace.openingTime'));

    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "closingTime" TEXT NOT NULL DEFAULT '22:00';`
    ).then(() => executedStatements.push('Workspace.closingTime'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "is24Hours" BOOLEAN NOT NULL DEFAULT false;'
    ).then(() => executedStatements.push('Workspace.is24Hours'));

    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "isVisible" BOOLEAN NOT NULL DEFAULT true;'
    ).then(() => executedStatements.push('Workspace.isVisible'));

    // Support tickets can be raised by individuals and partners, who have no company
    await prisma.$executeRawUnsafe(
      'ALTER TABLE "Ticket" ALTER COLUMN "companyId" DROP NOT NULL;'
    ).then(() => executedStatements.push('Ticket.companyId nullable')).catch((err) => console.warn("[Schema Sync] Ticket.companyId warning:", err));
    for (const column of ['message', 'category', 'priority']) {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Ticket" ADD COLUMN IF NOT EXISTS "${column}" TEXT;`
      ).then(() => executedStatements.push(`Ticket.${column}`)).catch((err) => console.warn("[Schema Sync] Ticket column warning:", err));
    }

    // Rooms / sections of a workspace hub carry their own hourly rate and a finer room kind
    await prisma.$executeRawUnsafe('ALTER TABLE "WorkspaceSection" ADD COLUMN IF NOT EXISTS "hourlyRate" DOUBLE PRECISION;')
      .then(() => executedStatements.push('WorkspaceSection.hourlyRate')).catch((err) => console.warn("[Schema Sync] WorkspaceSection.hourlyRate warning:", err));
    await prisma.$executeRawUnsafe('ALTER TABLE "WorkspaceSection" ADD COLUMN IF NOT EXISTS "subType" TEXT;')
      .then(() => executedStatements.push('WorkspaceSection.subType')).catch((err) => console.warn("[Schema Sync] WorkspaceSection.subType warning:", err));
    await prisma.$executeRawUnsafe('ALTER TABLE "WorkspaceSection" ADD COLUMN IF NOT EXISTS "nameAr" TEXT;')
      .then(() => executedStatements.push('WorkspaceSection.nameAr')).catch((err) => console.warn("[Schema Sync] WorkspaceSection.nameAr warning:", err));

    // Notification type used to alert administrators about new support tickets
    await prisma.$executeRawUnsafe(
      `ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'SUPPORT_TICKET';`
    ).then(() => executedStatements.push('NotificationType.SUPPORT_TICKET')).catch((err) => console.warn("[Schema Sync] NotificationType warning:", err));

    // Bilingual (English / Arabic) workspace content, authored by providers and admins
    for (const column of ['nameAr', 'description', 'descriptionAr', 'address', 'addressAr', 'cityAr']) {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "${column}" TEXT;`
      ).then(() => executedStatements.push(`Workspace.${column}`)).catch((err) => console.warn("[Schema Sync] Workspace bilingual column warning:", err));
    }

    // 4b. Ensure the corporate wallet ledger table exists
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "CompanyWalletTransaction" (
        "id" TEXT NOT NULL,
        "companyId" TEXT NOT NULL,
        "userId" TEXT,
        "amount" DOUBLE PRECISION NOT NULL,
        "type" TEXT NOT NULL,
        "description" TEXT,
        "referenceId" TEXT,
        "balanceAfter" DOUBLE PRECISION NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "CompanyWalletTransaction_pkey" PRIMARY KEY ("id")
      );
    `).then(() => executedStatements.push('CompanyWalletTransaction'));

    await prisma.$executeRawUnsafe(
      'CREATE INDEX IF NOT EXISTS "CompanyWalletTransaction_companyId_createdAt_idx" ON "CompanyWalletTransaction"("companyId", "createdAt");'
    ).catch((err) => console.warn("[Schema Sync] CompanyWalletTransaction index warning:", err));

    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CompanyWalletTransaction_companyId_fkey') THEN
          ALTER TABLE "CompanyWalletTransaction" ADD CONSTRAINT "CompanyWalletTransaction_companyId_fkey"
            FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        END IF;
      END $$;
    `).catch((err) => console.warn("[Schema Sync] CompanyWalletTransaction FK warning:", err));

    // 4c. Requests from member accounts to join a company team
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "CompanyJoinRequest" (
        "id" TEXT NOT NULL,
        "companyId" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "decidedAt" TIMESTAMP(3),
        CONSTRAINT "CompanyJoinRequest_pkey" PRIMARY KEY ("id")
      );
    `).then(() => executedStatements.push('CompanyJoinRequest')).catch((err) => console.warn("[Schema Sync] CompanyJoinRequest warning:", err));

    for (const statement of [
      'CREATE INDEX IF NOT EXISTS "CompanyJoinRequest_companyId_status_idx" ON "CompanyJoinRequest"("companyId", "status");',
      'CREATE INDEX IF NOT EXISTS "CompanyJoinRequest_userId_status_idx" ON "CompanyJoinRequest"("userId", "status");',
    ]) {
      await prisma.$executeRawUnsafe(statement).catch((err) => console.warn("[Schema Sync] CompanyJoinRequest index warning:", err));
    }

    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CompanyJoinRequest_companyId_fkey') THEN
          ALTER TABLE "CompanyJoinRequest" ADD CONSTRAINT "CompanyJoinRequest_companyId_fkey"
            FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CompanyJoinRequest_userId_fkey') THEN
          ALTER TABLE "CompanyJoinRequest" ADD CONSTRAINT "CompanyJoinRequest_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        END IF;
      END $$;
    `).catch((err) => console.warn("[Schema Sync] CompanyJoinRequest FK warning:", err));

    // 4d. One-time code attempts, team-booking attendees and rescheduling
    for (const [label, statement] of [
      ['OtpCode.attempts', 'ALTER TABLE "OtpCode" ADD COLUMN IF NOT EXISTS "attempts" INTEGER NOT NULL DEFAULT 0;'],
      ['DirectBooking.attendeeIds', 'ALTER TABLE "DirectBooking" ADD COLUMN IF NOT EXISTS "attendeeIds" TEXT[] DEFAULT ARRAY[]::TEXT[];'],
      ['DirectBooking.rescheduleCount', 'ALTER TABLE "DirectBooking" ADD COLUMN IF NOT EXISTS "rescheduleCount" INTEGER NOT NULL DEFAULT 0;'],
      ['DirectBooking.rescheduledFrom', 'ALTER TABLE "DirectBooking" ADD COLUMN IF NOT EXISTS "rescheduledFrom" TIMESTAMP(3);'],
      ['HourlyBooking.attendeeIds', 'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "attendeeIds" TEXT[] DEFAULT ARRAY[]::TEXT[];'],
      ['HourlyBooking.rescheduleCount', 'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "rescheduleCount" INTEGER NOT NULL DEFAULT 0;'],
      ['HourlyBooking.rescheduledFrom', 'ALTER TABLE "HourlyBooking" ADD COLUMN IF NOT EXISTS "rescheduledFrom" TIMESTAMP(3);'],
    ] as const) {
      await prisma.$executeRawUnsafe(statement)
        .then(() => executedStatements.push(label))
        .catch((err) => console.warn(`[Schema Sync] ${label} warning:`, err));
    }

    // 4e. Shared sessions and sign-in lockout, email language, company money in members' wallets
    for (const [label, statement] of [
      ['User.sessionsRevokedAt', 'ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "sessionsRevokedAt" TIMESTAMP(3);'],
      ['RevokedToken', `CREATE TABLE IF NOT EXISTS "RevokedToken" (
        "tokenHash" TEXT NOT NULL,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "RevokedToken_pkey" PRIMARY KEY ("tokenHash")
      );`],
      ['RevokedToken index', 'CREATE INDEX IF NOT EXISTS "RevokedToken_expiresAt_idx" ON "RevokedToken"("expiresAt");'],
      ['LoginAttempt', `CREATE TABLE IF NOT EXISTS "LoginAttempt" (
        "email" TEXT NOT NULL,
        "failures" INTEGER NOT NULL DEFAULT 0,
        "windowStart" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("email")
      );`],
      ['User.locale', `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "locale" TEXT NOT NULL DEFAULT 'ar';`],
      ['User.companySpendLimit', 'ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "companySpendLimit" DOUBLE PRECISION;'],
      ['Wallet.companyCredit', 'ALTER TABLE "Wallet" ADD COLUMN IF NOT EXISTS "companyCredit" DOUBLE PRECISION NOT NULL DEFAULT 0;'],
      ['Wallet.companyCreditCompanyId', 'ALTER TABLE "Wallet" ADD COLUMN IF NOT EXISTS "companyCreditCompanyId" TEXT;'],
      ['WalletTransaction.companyAmount', 'ALTER TABLE "WalletTransaction" ADD COLUMN IF NOT EXISTS "companyAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;'],
    ] as const) {
      await prisma.$executeRawUnsafe(statement)
        .then(() => executedStatements.push(label))
        .catch((err) => console.warn(`[Schema Sync] ${label} warning:`, err));
    }

    // 5. Super Admin provisioning comes from environment variables only (see lib/auth/super-admin.ts);
    //    no credentials are hard-coded any more.
    executedStatements.push(...(await provisionSuperAdmin()));

    isSchemaEnsured = true;
    return {
      success: true,
      message: "Database schema and Super Admin account synchronized successfully.",
      details: executedStatements,
    };
  } catch (error) {
    console.error("[Schema Sync Error]:", error);
    return {
      success: false,
      message: errorMessage(error, "Database schema synchronization failed."),
      details: error,
    };
  }
}
