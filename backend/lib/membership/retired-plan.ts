import { prisma } from "@/lib/prisma";

/**
 * The cancelled quote-only plan that earlier versions seeded with no price and no visits. A plan an administrator
 * creates with a real price or visits never matches, whatever its name.
 */
const RETIRED_PLAN = { planName: "Custom Enterprise", totalVisitsAllowed: 0, price: 0 };

export function isRetiredPlan(plan: { planName: string; totalVisitsAllowed: number; price: number }): boolean {
  return (
    plan.price === RETIRED_PLAN.price &&
    plan.totalVisitsAllowed === RETIRED_PLAN.totalVisitsAllowed &&
    plan.planName.trim().toLowerCase() === RETIRED_PLAN.planName.toLowerCase()
  );
}

/**
 * Deletes the given retired plans that have no subscriptions. One with subscriptions stays in the table, so
 * subscription history keeps its plan. Best effort: callers hide retired plans whether or not this succeeds.
 */
export async function deleteRetiredPlans(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  try {
    await prisma.membershipPlan.deleteMany({ where: { id: { in: ids }, subscriptions: { none: {} } } });
  } catch (error) {
    console.warn("Retired membership plan cleanup failed:", error);
  }
}
