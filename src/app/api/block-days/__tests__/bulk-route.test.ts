import type { NextRequest } from "next/server";
import { BlockedDayKind } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ResolvedSperrlisteSettings } from "@/lib/sperrliste-settings";
import { POST } from "../bulk/route";

type Row = { userId: string; date: Date; kind: BlockedDayKind; reason: string | null };

// Kleiner In-Memory-Speicher: bildet die Prisma-Aufrufe der Bulk-Route nach, damit der Test
// prüft, welcher Zustand am Ende tatsächlich gespeichert wäre.
const { rows, requireAuthMock, hasPermissionMock, readSettingsMock, resolveSettingsMock } =
  vi.hoisted(() => ({
    rows: [] as Row[],
    requireAuthMock: vi.fn(),
    hasPermissionMock: vi.fn(),
    readSettingsMock: vi.fn(),
    resolveSettingsMock: vi.fn(),
  }));

const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    blockedDay: {
      createMany: async ({ data, skipDuplicates }: { data: Row[]; skipDuplicates?: boolean }) => {
        let count = 0;
        for (const row of data) {
          const exists = rows.some((r) => r.userId === row.userId && sameDay(r.date, row.date));
          if (exists && skipDuplicates) continue;
          rows.push({ ...row });
          count += 1;
        }
        return { count };
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { userId: string; date: { in: Date[] }; kind: { notIn: BlockedDayKind[] } };
        data: Partial<Row>;
      }) => {
        let count = 0;
        for (const row of rows) {
          if (
            row.userId === where.userId &&
            where.date.in.some((d) => sameDay(d, row.date)) &&
            !where.kind.notIn.includes(row.kind)
          ) {
            Object.assign(row, data);
            count += 1;
          }
        }
        return { count };
      },
      findMany: async ({ where }: { where: { userId: string; date: { in: Date[] } } }) =>
        rows
          .filter((r) => r.userId === where.userId && where.date.in.some((d) => sameDay(d, r.date)))
          .map((r) => ({
            id: `${r.userId}-${r.date.toISOString()}`,
            createdAt: new Date(0),
            ...r,
          })),
    },
    $transaction: async (operations: Promise<unknown>[]) => {
      const results: unknown[] = [];
      for (const operation of operations) results.push(await operation);
      return results;
    },
  },
}));

vi.mock("@/lib/rbac", () => ({
  requireAuth: requireAuthMock,
  getSession: requireAuthMock,
}));

vi.mock("@/lib/permissions", () => ({
  hasPermission: hasPermissionMock,
}));

vi.mock("@/lib/sperrliste-settings", () => ({
  DEFAULT_FREEZE_DAYS: 0,
  readSperrlisteSettings: readSettingsMock,
  resolveBlocklistSettings: resolveSettingsMock,
}));

vi.mock("@/lib/calendar/decline-notifications", () => ({
  notifyPlannersOfNewBlocks: vi.fn().mockResolvedValue(undefined),
}));

const settings: ResolvedSperrlisteSettings = {
  id: "default",
  freezeDays: 0,
  preferredWeekdays: [],
  exceptionWeekdays: [],
  holidaySource: { mode: "default", url: null, effectiveUrl: null },
  holidayStatus: { status: "unknown", message: null, checkedAt: null },
  publicHolidaySource: { mode: "default", url: null, effectiveUrl: null },
  publicHolidayStatus: { status: "unknown", message: null, checkedAt: null },
  updatedAt: null,
  cacheKey: "default|0",
};

describe("block days bulk route", () => {
  const createRequest = (body: unknown) =>
    ({
      json: async () => body,
    }) as NextRequest;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-10T12:00:00.000Z"));
    rows.length = 0;
    requireAuthMock.mockResolvedValue({ user: { id: "user-1" } });
    hasPermissionMock.mockResolvedValue(true);
    readSettingsMock.mockResolvedValue(null);
    resolveSettingsMock.mockReturnValue(settings);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("überschreibt einen vorhandenen „bevorzugt“-Tag mit dem gewählten Zustand", async () => {
    rows.push({
      userId: "user-1",
      date: new Date("2025-03-01T00:00:00.000Z"),
      kind: BlockedDayKind.PREFERRED,
      reason: null,
    });

    const response = await POST(
      createRequest({ dates: ["2025-03-01", "2025-03-02"], kind: "BLOCKED", reason: "Urlaub" }),
    );

    expect(response.status).toBe(200);
    const stored = rows.find((r) => sameDay(r.date, new Date("2025-03-01T00:00:00.000Z")));
    expect(stored?.kind).toBe(BlockedDayKind.BLOCKED);
    expect(rows).toHaveLength(2);

    const payload = await response.json();
    expect(payload.created).toEqual(
      expect.arrayContaining([expect.objectContaining({ date: "2025-03-01", kind: "BLOCKED" })]),
    );
  });
});
