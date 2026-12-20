import { beforeEach, describe, expect, it, vi } from "vitest";

const plan = vi.hoisted(() => ({ findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { membershipPlan: plan } }));
vi.mock("@/lib/auth/verify-token", () => ({ getTokenFromRequest: vi.fn(), unauthorizedResponse: vi.fn() }));

import { GET } from "@/app/api/membership-plans/route";
import { isRetiredPlan } from "@/lib/membership/retired-plan";

const retired = { id: "old", planName: "Custom Enterprise", type: "B2B", totalVisitsAllowed: 0, price: 0 };
const team = { id: "team", planName: "Team Pass", type: "B2B", totalVisitsAllowed: 150, price: 7500 };
const business = { id: "business", planName: "Business Pass", type: "B2B", totalVisitsAllowed: 500, price: 18000 };

beforeEach(() => {
  vi.resetAllMocks();
  plan.deleteMany.mockResolvedValue({ count: 1 });
});

describe("retired Custom Enterprise plan", () => {
  it("is recognised only with no price and no visits", () => {
    expect(isRetiredPlan(retired)).toBe(true);
    expect(isRetiredPlan({ ...retired, price: 25000 })).toBe(false);
    expect(isRetiredPlan({ ...retired, totalVisitsAllowed: 10 })).toBe(false);
    expect(isRetiredPlan(team)).toBe(false);
    expect(isRetiredPlan(business)).toBe(false);
  });

  it("is hidden and deleted only when it has no subscriptions", async () => {
    plan.findMany.mockResolvedValue([team, retired, business]);
    expect(await (await GET()).json()).toEqual([team, business]);
    expect(plan.deleteMany).toHaveBeenCalledWith({ where: { id: { in: ["old"] }, subscriptions: { none: {} } } });
    expect(plan.create).not.toHaveBeenCalled();
  });

  it("stays hidden when the cleanup fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    plan.findMany.mockResolvedValue([team, retired]);
    plan.deleteMany.mockRejectedValue(new Error("foreign key"));
    expect(await (await GET()).json()).toEqual([team]);
  });

  it("is never created again", async () => {
    plan.findMany.mockResolvedValue([team, business]);
    await GET();
    expect(plan.create).not.toHaveBeenCalled();
    expect(plan.deleteMany).not.toHaveBeenCalled();
  });

  it("is not part of the first seed", async () => {
    plan.findMany.mockResolvedValue([]);
    await GET();
    expect(plan.create.mock.calls.map(([arg]) => arg.data.planName)).toEqual([
      "Day Pass", "Monthly Pass", "Yearly Pass", "Team Pass", "Business Pass",
    ]);
  });
});
