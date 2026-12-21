import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ $executeRaw: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("@/lib/db/schema-sync", () => ({ ensureDatabaseSchema: async () => undefined }));

import { ALL_STANDARD_SPACES } from "@/lib/db/seed-data";
import { RETIRED_STOCK_PHOTOS, replaceRetiredStockPhotos } from "@/lib/db/stock-photos";

beforeEach(() => vi.resetAllMocks());

describe("retired stock photos", () => {
  it("are no longer seeded", () => {
    const seeded = ALL_STANDARD_SPACES.flatMap((space) => space.images).join(" ");
    for (const retired of Object.keys(RETIRED_STOCK_PHOTOS)) expect(seeded).not.toContain(retired);
  });

  it("are replaced by photos that are not retired themselves", () => {
    for (const replacement of Object.values(RETIRED_STOCK_PHOTOS)) expect(RETIRED_STOCK_PHOTOS[replacement]).toBeUndefined();
  });

  it("are swapped in one statement that only reports venues it changed", async () => {
    db.$executeRaw.mockResolvedValueOnce(3).mockResolvedValueOnce(0);
    expect(await replaceRetiredStockPhotos()).toEqual(["Replaced retired stock photos on 3 venues"]);
    expect(await replaceRetiredStockPhotos()).toEqual([]);
    const [query] = db.$executeRaw.mock.calls[0] as [{ sql: string; values: unknown[] }];
    expect(query.sql).toContain('UPDATE "Workspace"');
    for (const [retired, replacement] of Object.entries(RETIRED_STOCK_PHOTOS)) {
      expect(query.values).toContain(retired);
      expect(query.values).toContain(replacement);
    }
  });
});
